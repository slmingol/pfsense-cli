export NODE_NO_WARNINGS = 1
export BUILDKIT_PROGRESS = quiet

-include config.mk

# ---------------------------------------------------------------------------
# Runtime detection: podman > docker > node (fallback)
# ---------------------------------------------------------------------------
_PODMAN := $(shell command -v podman 2>/dev/null)
_DOCKER := $(shell command -v docker 2>/dev/null)

ifneq ($(_PODMAN),)
  CONTAINER_RUNTIME := podman
else ifneq ($(_DOCKER),)
  CONTAINER_RUNTIME := docker
else
  CONTAINER_RUNTIME :=
endif

ADB_KEYS_MOUNT := $(if $(wildcard $(HOME)/.android/adbkey),-v $(HOME)/.android:/root/.android:ro)

IMAGE ?= pfsense-cli

ifneq ($(CONTAINER_RUNTIME),)
  CLI := $(CONTAINER_RUNTIME) run --rm --env-file .env $(ADB_KEYS_MOUNT) $(IMAGE)
  _IMAGE_CHECK := $(shell $(CONTAINER_RUNTIME) image inspect $(IMAGE) >/dev/null 2>&1 || \
                    $(CONTAINER_RUNTIME) build -t $(IMAGE) . >/dev/null 2>&1)
else
  CLI := $(CLI)
endif

.PHONY: build run dns-list dns-add dns-update dns-delete dns-alias-add dns-alias-delete add-dual-alias \
	haproxy-list haproxy-add haproxy-delete haproxy-use-dns haproxy-use-ip \
	haproxy-disable-resolver haproxy-inspect haproxy-apply haproxy-restart haproxy-route-add haproxy-route-delete haproxy-set-timeouts \
	add-service delete-service list-hosts help cli-help test-api check-version \
	wg-status wg-provision wg-apply wg-dry-run wg-teardown \
	fw-rule-list fw-rule-add fw-rule-delete fw-rule-update \
	fw-alias-list fw-alias-create fw-alias-add-host fw-alias-remove-host fw-alias-delete fw-alias-sync fw-alias-export \
	bulk-import bulk-export \
	cert-list cert-import cert-delete cert-renew cert-check cert-check-schedule cert-check-unschedule cert-check-cron-status cert-renew-wildcard \
	config-history config-history-prune config-history-schedule config-history-unschedule config-history-cron-status \
	optics-show dhcp-list dhcp-add dhcp-update dhcp-delete \
	backup-usb-status backup-usb-now backup-usb-install backup-usb-readme backup-usb-cache-pkgs \
	watchdog-list watchdog-add watchdog-remove dhcp-wol \
	avahi-show avahi-configure
.DEFAULT_GOAL := help

HOST_BUB         ?= docker-host-01-svcs
HOST_LAMOLABS    ?= lamolabs-svcs
DOMAIN_BACKEND   ?= bub.lan
DOMAIN_FRONTEND  ?= lamolabs.org
HAPROXY_FRONTEND ?= HomePrivateServers
SSL              ?= false

# WireGuard / ProtonVPN defaults (override on command line)
TUNNEL      ?= ProtonVPN01
IFACE       ?= PROTONVPN
GW          ?=
GW_GROUP    ?= ProtonVPN_GWGrp
LISTEN_PORT ?= 51821
MTU         ?= 1420
MONITOR_IP  ?= 1.1.1.1
LAN_SUBNET  ?= 192.168.7.0/24
LAN         ?= lan
KS_ALIAS    ?=

help: ## Show this help message
	@printf "\n\033[1;37mpfSense CLI\033[0m — DNS & HAProxy management\n\n"
	@awk 'BEGIN {FS = ":.*?## "} \
	  /^##@/ { printf "\n\033[1;33m%s\033[0m\n", substr($$0, 5) } \
	  /^[a-zA-Z_-]+:.*?## / { printf "  \033[36m%-28s\033[0m %s\n", $$1, $$2 }' \
	  $(MAKEFILE_LIST)
	@printf "\n"
	@printf "\033[1mExamples:\033[0m\n"
	@printf "  \033[32mmake add-service\033[0m    ALIAS=myapp PORT=8080 DESC='My Application'\n"
	@printf "  \033[32mmake delete-service\033[0m ALIAS=myapp\n"
	@printf "\n"
	@printf "  \033[90m# HOST_BUB / HOST_LAMOLABS: hostname (no domain) of an existing DNS entry\033[0m\n"
	@printf "  \033[90m# in the respective domain. Run 'make list-hosts' to see valid values.\033[0m\n"
	@printf "  \033[32mmake add-service\033[0m    ALIAS=myapp PORT=8080 DESC='My App' HOST_BUB=docker-host-02-svcs HOST_LAMOLABS=lamolabs-svcs\n"
	@printf "  \033[32mmake add-service\033[0m    ALIAS=myapp PORT=8080 DESC='My App' HOST_BUB=orangepi5-svcs     HOST_LAMOLABS=lamolabs-svcs\n"
	@printf "  \033[32mmake add-service\033[0m    ALIAS=myapp PORT=443  DESC='My App' HOST_BUB=docker-host-02-svcs SSL=true \033[90m# backend serves HTTPS\033[0m\n"
	@printf "  \033[32mmake delete-service\033[0m ALIAS=myapp HOST_BUB=docker-host-02-svcs HOST_LAMOLABS=lamolabs-svcs\n"
	@printf "\n"
	@printf "  \033[32mmake list-hosts\033[0m    \033[90m# show available HOST_BUB / HOST_LAMOLABS values\033[0m\n"
	@printf "  \033[32mmake dns-list\033[0m      \033[90m# list all DNS entries\033[0m\n"
	@printf "  \033[32mmake haproxy-list\033[0m  \033[90m# list all HAProxy backends\033[0m\n"
	@printf "\n"
	@printf "  \033[32mmake wg-provision\033[0m CONF=~/Downloads/protonvpn.conf KILL_SWITCH='192.168.7.6/32' KS_ALIAS=NordVPN_KS_Hosts\n"
	@printf "  \033[32mmake wg-provision\033[0m CONF=~/Downloads/protonvpn.conf KILL_SWITCH='192.168.7.6/32 192.168.7.7/32'\n"
	@printf "                    TUNNEL=ProtonVPN02 IFACE=PROTONVPN2 LISTEN_PORT=51822 MONITOR_IP=9.9.9.9\n"
	@printf "  \033[32mmake wg-dry-run\033[0m   CONF=~/Downloads/protonvpn.conf KILL_SWITCH='192.168.7.6/32'\n"
	@printf "  \033[32mmake wg-teardown\033[0m  KS_ALIAS=NordVPN_KS_Hosts \033[90m# remove rules, gateway, peer, NAT, and alias\033[0m\n"
	@printf "  \033[32mmake wg-status\033[0m    \033[90m# show tunnel and peer status\033[0m\n"
	@printf "\n"
	@printf "  \033[32mmake fw-alias-list\033[0m       \033[90m# list all firewall aliases\033[0m\n"
	@printf "  \033[32mmake fw-alias-add-host\033[0m    NAME=NordVPN_KS_Hosts HOST=192.168.7.7 DETAIL='pi-vpn2'\n"
	@printf "  \033[32mmake fw-alias-remove-host\033[0m NAME=NordVPN_KS_Hosts HOST=192.168.7.7\n"
	@printf "\n"
	@printf "For CLI help: \033[36mmake cli-help\033[0m\n\n"

##@ Service Management

# Usage: make add-service ALIAS=myapp PORT=5431 DESC="My App - https://github.com/..."
add-service: ## Add complete service (ALIAS= PORT= DESC= [SSL=true]) - DNS + HAProxy
	@if [ -z "$(ALIAS)" ] || [ -z "$(PORT)" ] || [ -z "$(DESC)" ]; then \
		echo "Error: ALIAS, PORT, and DESC are required"; \
		echo "Usage: make add-service ALIAS=service-name PORT=8080 DESC='Service description' [HOST_BUB=backend-host] [HOST_LAMOLABS=frontend-host] [SSL=true]"; \
		exit 1; \
	fi
	@printf "\n\033[1;36m[1/4]\033[0m DNS alias \033[36m$(ALIAS).$(DOMAIN_BACKEND)\033[0m → \033[36m$(HOST_BUB).$(DOMAIN_BACKEND)\033[0m \033[90m(backend)\033[0m\n"
	@$(CLI) alias:add --host $(HOST_BUB) --domain $(DOMAIN_BACKEND) --alias-host $(ALIAS) --alias-domain $(DOMAIN_BACKEND) --description "$(DESC)"
	@printf "\n\033[1;36m[2/4]\033[0m DNS alias \033[36m$(ALIAS).$(DOMAIN_FRONTEND)\033[0m → \033[36m$(HOST_LAMOLABS).$(DOMAIN_FRONTEND)\033[0m \033[90m(frontend)\033[0m\n"
	@$(CLI) alias:add --host $(HOST_LAMOLABS) --domain $(DOMAIN_FRONTEND) --alias-host $(ALIAS) --alias-domain $(DOMAIN_FRONTEND) --description "$(DESC)"
	@printf "\n\033[1;36m[3/4]\033[0m HAProxy backend \033[36m$(ALIAS)\033[0m → \033[36m$(ALIAS).$(DOMAIN_BACKEND):$(PORT)\033[0m$(if $(filter true,$(SSL)), \033[33m[SSL]\033[0m)\n"
	@$(CLI) haproxy:add --name $(ALIAS) --server-name $(ALIAS).$(DOMAIN_BACKEND) --server-address $(ALIAS).$(DOMAIN_BACKEND) --server-port $(PORT) $(if $(filter true,$(SSL)),--ssl) 2>/dev/null
	@printf "\n\033[1;36m[4/4]\033[0m Frontend route \033[36m$(ALIAS).$(DOMAIN_FRONTEND)\033[0m → \033[36m$(ALIAS)\033[0m backend\n"
	@$(CLI) haproxy:route-add --frontend $(HAPROXY_FRONTEND) --acl $(ALIAS) --hostname $(ALIAS).$(DOMAIN_FRONTEND) --backend $(ALIAS) 2>/dev/null
	@printf "\n\033[1;32m✓ Service \033[1;37m$(ALIAS)\033[1;32m fully configured!\033[0m\n"
	@printf "\n  \033[1mDNS:\033[0m\n"
	@printf "    \033[90m-\033[0m \033[36m$(ALIAS).$(DOMAIN_BACKEND)\033[0m \033[90m→ $(HOST_BUB).$(DOMAIN_BACKEND) (backend)\033[0m\n"
	@printf "    \033[90m-\033[0m \033[36m$(ALIAS).$(DOMAIN_FRONTEND)\033[0m \033[90m→ $(HOST_LAMOLABS).$(DOMAIN_FRONTEND) (HAProxy frontend)\033[0m\n"
	@printf "\n  \033[1mHAProxy:\033[0m\n"
	@printf "    \033[90m-\033[0m Backend: \033[36m$(ALIAS)\033[0m \033[90m→\033[0m \033[36m$(ALIAS).$(DOMAIN_BACKEND):$(PORT)\033[0m\n"
	@printf "    \033[90m-\033[0m Frontend \033[33m$(HAPROXY_FRONTEND)\033[0m: \033[36m$(ALIAS).$(DOMAIN_FRONTEND)\033[0m \033[90m→\033[0m \033[36m$(ALIAS)\033[0m backend\n"
	@printf "\n  \033[1mAccess via:\033[0m \033[1;32mhttps://$(ALIAS).$(DOMAIN_FRONTEND)\033[0m\n\n"

# Usage: make delete-service ALIAS=myapp [HOST_BUB=docker-host-01-svcs] [HOST_LAMOLABS=lamolabs-svcs]
delete-service: ## Remove complete service (ALIAS=) - DNS + HAProxy (reverse of add-service)
	@if [ -z "$(ALIAS)" ]; then \
		echo "Error: ALIAS is required"; \
		echo "Usage: make delete-service ALIAS=service-name [HOST_BUB=backend-host] [HOST_LAMOLABS=frontend-host]"; \
		exit 1; \
	fi
	@printf "\n\033[1;36m[1/4]\033[0m Frontend route \033[36m$(ALIAS).$(DOMAIN_FRONTEND)\033[0m\n"
	@$(CLI) haproxy:route-delete --frontend $(HAPROXY_FRONTEND) --acl $(ALIAS) 2>/dev/null || true
	@printf "\n\033[1;36m[2/4]\033[0m HAProxy backend \033[36m$(ALIAS)\033[0m\n"
	@$(CLI) haproxy:delete --name $(ALIAS) 2>/dev/null || true
	@printf "\n\033[1;36m[3/4]\033[0m DNS alias \033[36m$(ALIAS).$(DOMAIN_FRONTEND)\033[0m → \033[36m$(HOST_LAMOLABS).$(DOMAIN_FRONTEND)\033[0m \033[90m(frontend)\033[0m\n"
	@$(CLI) alias:delete --host $(HOST_LAMOLABS) --domain $(DOMAIN_FRONTEND) --alias-host $(ALIAS) --alias-domain $(DOMAIN_FRONTEND) 2>/dev/null || true
	@printf "\n\033[1;36m[4/4]\033[0m DNS alias \033[36m$(ALIAS).$(DOMAIN_BACKEND)\033[0m → \033[36m$(HOST_BUB).$(DOMAIN_BACKEND)\033[0m \033[90m(backend)\033[0m\n"
	@$(CLI) alias:delete --host $(HOST_BUB) --domain $(DOMAIN_BACKEND) --alias-host $(ALIAS) --alias-domain $(DOMAIN_BACKEND) 2>/dev/null || true
	@printf "\n\033[1;32m✓ Service \033[1;37m$(ALIAS)\033[1;32m removed!\033[0m\n"
	@printf "\n  \033[1mDeleted:\033[0m\n"
	@printf "    \033[90m-\033[0m Frontend ACL+Action: \033[36m$(ALIAS).$(DOMAIN_FRONTEND)\033[0m\n"
	@printf "    \033[90m-\033[0m HAProxy backend: \033[36m$(ALIAS)\033[0m\n"
	@printf "    \033[90m-\033[0m DNS alias: \033[36m$(ALIAS).$(DOMAIN_FRONTEND)\033[0m\n"
	@printf "    \033[90m-\033[0m DNS alias: \033[36m$(ALIAS).$(DOMAIN_BACKEND)\033[0m\n\n"

list-hosts: ## Show valid HOST_BUB and HOST_LAMOLABS values (queries live DNS)
	@echo "Querying pfSense DNS for registered hosts..."
	@echo ""
	@echo "Backend hosts  (HOST_BUB candidates — $(DOMAIN_BACKEND) domain):"
	@result=$$($(CLI) list 2>/dev/null \
	  | sed 's/\x1b\[[0-9;]*m//g' \
	  | grep -E '^\s*[0-9]+\.' | grep '\.$(DOMAIN_BACKEND)' \
	  | sed 's/.*[0-9]\+\. //; s/\.$(DOMAIN_BACKEND)//'); \
	if [ -z "$$result" ]; then echo "  (none found)"; else echo "$$result" | sed 's/^/  /'; fi
	@echo ""
	@echo "Frontend hosts (HOST_LAMOLABS candidates — $(DOMAIN_FRONTEND) domain):"
	@result=$$($(CLI) list 2>/dev/null \
	  | sed 's/\x1b\[[0-9;]*m//g' \
	  | grep -E '^\s*[0-9]+\.' | grep '\.$(DOMAIN_FRONTEND)' \
	  | sed 's/.*[0-9]\+\. //; s/\.$(DOMAIN_FRONTEND)//'); \
	if [ -z "$$result" ]; then echo "  (none found)"; else echo "$$result" | sed 's/^/  /'; fi

##@ DNS

dns-list: ## List all DNS entries
	@$(CLI) list 2>/dev/null

dns-add: ## Add DNS entry (HOST= DOMAIN= IP= [DESC=])
	@if [ -z "$(HOST)" ] || [ -z "$(DOMAIN)" ] || [ -z "$(IP)" ]; then \
		echo "Error: HOST, DOMAIN, and IP are required"; \
		echo "Usage: make dns-add HOST=myserver DOMAIN=local.lan IP=192.168.1.100 [DESC='Description']"; \
		exit 1; \
	fi
	@$(CLI) add --host $(HOST) --domain $(DOMAIN) --ip $(IP) $(if $(DESC),--description "$(DESC)") 2>/dev/null

dns-update: ## Update DNS entry (HOST= DOMAIN= [IP=] [DESC=])
	@if [ -z "$(HOST)" ] || [ -z "$(DOMAIN)" ]; then \
		echo "Error: HOST and DOMAIN are required"; \
		echo "Usage: make dns-update HOST=myserver DOMAIN=local.lan [IP=192.168.1.101] [DESC='Description']"; \
		exit 1; \
	fi
	@$(CLI) update --host $(HOST) --domain $(DOMAIN) $(if $(IP),--ip $(IP)) $(if $(DESC),--description "$(DESC)") 2>/dev/null

dns-delete: ## Delete DNS entry (HOST= DOMAIN=)
	@if [ -z "$(HOST)" ] || [ -z "$(DOMAIN)" ]; then \
		echo "Error: HOST and DOMAIN are required"; \
		echo "Usage: make dns-delete HOST=myserver DOMAIN=local.lan"; \
		exit 1; \
	fi
	@$(CLI) delete --host $(HOST) --domain $(DOMAIN) 2>/dev/null

dns-alias-add: ## Add DNS alias (HOST= DOMAIN= ALIAS= ALIAS_DOMAIN= [DESC=])
	@if [ -z "$(HOST)" ] || [ -z "$(DOMAIN)" ] || [ -z "$(ALIAS)" ] || [ -z "$(ALIAS_DOMAIN)" ]; then \
		echo "Error: HOST, DOMAIN, ALIAS, and ALIAS_DOMAIN are required"; \
		echo "Usage: make dns-alias-add HOST=myserver DOMAIN=local.lan ALIAS=www ALIAS_DOMAIN=local.lan [DESC='Description']"; \
		exit 1; \
	fi
	@$(CLI) alias:add --host $(HOST) --domain $(DOMAIN) --alias-host $(ALIAS) --alias-domain $(ALIAS_DOMAIN) $(if $(DESC),--description "$(DESC)") 2>/dev/null

dns-alias-delete: ## Delete DNS alias (HOST= DOMAIN= ALIAS= ALIAS_DOMAIN=)
	@if [ -z "$(HOST)" ] || [ -z "$(DOMAIN)" ] || [ -z "$(ALIAS)" ] || [ -z "$(ALIAS_DOMAIN)" ]; then \
		echo "Error: HOST, DOMAIN, ALIAS, and ALIAS_DOMAIN are required"; \
		echo "Usage: make dns-alias-delete HOST=myserver DOMAIN=local.lan ALIAS=www ALIAS_DOMAIN=local.lan"; \
		exit 1; \
	fi
	@$(CLI) alias:delete --host $(HOST) --domain $(DOMAIN) --alias-host $(ALIAS) --alias-domain $(ALIAS_DOMAIN) 2>/dev/null

# Usage: make add-dual-alias ALIAS=myapp DESC="My App - https://github.com/..."
add-dual-alias: ## Add alias to both DOMAIN_BACKEND and DOMAIN_FRONTEND (ALIAS= DESC=)
	@if [ -z "$(ALIAS)" ] || [ -z "$(DESC)" ]; then \
		echo "Error: ALIAS and DESC are required"; \
		echo "Usage: make add-dual-alias ALIAS=service-name DESC='Service description'"; \
		exit 1; \
	fi
	@echo "Adding $(ALIAS) alias to $(HOST_BUB).$(DOMAIN_BACKEND)..."
	@$(CLI) alias:add --host $(HOST_BUB) --domain $(DOMAIN_BACKEND) --alias-host $(ALIAS) --alias-domain $(DOMAIN_BACKEND) --description "$(DESC)" 2>/dev/null
	@echo "Adding $(ALIAS) alias to $(HOST_LAMOLABS).$(DOMAIN_FRONTEND)..."
	@$(CLI) alias:add --host $(HOST_LAMOLABS) --domain $(DOMAIN_FRONTEND) --alias-host $(ALIAS) --alias-domain $(DOMAIN_FRONTEND) --description "$(DESC)" 2>/dev/null

##@ HAProxy

haproxy-list: ## List all HAProxy backends
	@$(CLI) haproxy:list 2>/dev/null

haproxy-add: ## Add HAProxy backend (NAME= SERVER= PORT=)
	@if [ -z "$(NAME)" ] || [ -z "$(SERVER)" ] || [ -z "$(PORT)" ]; then \
		echo "Error: NAME, SERVER, and PORT are required"; \
		echo "Usage: make haproxy-add NAME=backend-name SERVER=server.domain.com PORT=8080"; \
		exit 1; \
	fi
	@$(CLI) haproxy:add --name $(NAME) --server-name $(SERVER) --server-address $(SERVER) --server-port $(PORT) $(if $(filter true,$(SSL)),--ssl) 2>/dev/null

haproxy-delete: ## Delete HAProxy backend (NAME=)
	@if [ -z "$(NAME)" ]; then \
		echo "Error: NAME is required"; \
		echo "Usage: make haproxy-delete NAME=backend-name"; \
		exit 1; \
	fi
	@$(CLI) haproxy:delete --name $(NAME) 2>/dev/null

haproxy-frontend-list: ## List HAProxy frontends (FILTER= optional)
	@$(CLI) haproxy:frontend-list $(if $(FILTER),--filter $(FILTER)) 2>/dev/null

haproxy-frontend-add: ## Create HAProxy frontend (NAME= BIND= [MODE=http] [CERT=])
	@if [ -z "$(NAME)" ] || [ -z "$(BIND)" ]; then \
		echo "Error: NAME and BIND are required"; \
		echo "Usage: make haproxy-frontend-add NAME=my-frontend BIND=0.0.0.0:443 [MODE=http] [CERT=my-cert]"; \
		exit 1; \
	fi
	@$(CLI) haproxy:frontend-add --name $(NAME) --bind $(BIND) $(if $(MODE),--mode $(MODE)) $(if $(CERT),--cert $(CERT)) 2>/dev/null

haproxy-frontend-delete: ## Delete HAProxy frontend (NAME=)
	@if [ -z "$(NAME)" ]; then \
		echo "Error: NAME is required"; \
		echo "Usage: make haproxy-frontend-delete NAME=my-frontend"; \
		exit 1; \
	fi
	@$(CLI) haproxy:frontend-delete --name $(NAME) 2>/dev/null

haproxy-frontend-cert: ## Assign/swap SSL cert on a frontend (NAME= CERT=)
	@if [ -z "$(NAME)" ] || [ -z "$(CERT)" ]; then \
		echo "Error: NAME and CERT are required"; \
		echo "Usage: make haproxy-frontend-cert NAME=my-frontend CERT=my-wildcard-cert"; \
		exit 1; \
	fi
	@$(CLI) haproxy:frontend-cert --name $(NAME) --cert $(CERT) 2>/dev/null

haproxy-use-dns: ## Dry-run by default: show which backend IPs would convert to .bub.lan hostnames (APPLY=true to apply, NAME= to scope)
	@$(CLI) haproxy:use-dns $(if $(filter true,$(APPLY)),--apply) $(if $(NAME),--name $(NAME)) 2>/dev/null

haproxy-use-ip: ## Dry-run by default: show which backend hostnames would convert to static IPs (APPLY=true to apply, NAME= to scope)
	@$(CLI) haproxy:use-ip $(if $(filter true,$(APPLY)),--apply) $(if $(NAME),--name $(NAME)) 2>/dev/null

haproxy-disable-resolver: ## Clear resolver config on backend servers (APPLY=true to apply, NAME= to scope)
	@$(CLI) haproxy:disable-resolver $(if $(filter true,$(APPLY)),--apply) $(if $(NAME),--name $(NAME)) 2>/dev/null

haproxy-inspect: ## Dump raw JSON for a named backend and its server entries (NAME= required)
	@if [ -z "$(NAME)" ]; then \
		echo "Error: NAME is required"; \
		echo "Usage: make haproxy-inspect NAME=my-backend"; \
		exit 1; \
	fi
	@$(CLI) haproxy:inspect --name $(NAME) 2>/dev/null

CONNECT_TIMEOUT ?=
SERVER_TIMEOUT  ?=
TUNNEL_TIMEOUT  ?=

haproxy-set-timeouts: ## Set backend timeouts (NAME= required; CONNECT_TIMEOUT= SERVER_TIMEOUT= TUNNEL_TIMEOUT= in ms)
	@if [ -z "$(NAME)" ]; then \
		echo "Error: NAME is required"; \
		echo "Usage: make haproxy-set-timeouts NAME=mybackend TUNNEL_TIMEOUT=3600000"; \
		exit 1; \
	fi
	@$(CLI) haproxy:set-timeouts --name $(NAME) \
		$(if $(CONNECT_TIMEOUT),--connect-timeout $(CONNECT_TIMEOUT)) \
		$(if $(SERVER_TIMEOUT),--server-timeout $(SERVER_TIMEOUT)) \
		$(if $(TUNNEL_TIMEOUT),--tunnel-timeout $(TUNNEL_TIMEOUT)) \
		2>/dev/null

haproxy-apply: ## Apply pending HAProxy config changes
	@$(CLI) haproxy:apply 2>/dev/null

haproxy-restart: ## Restart the HAProxy service
	@$(CLI) haproxy:restart 2>/dev/null

FRONTEND   ?= $(HAPROXY_FRONTEND)
ROUTE_HOST ?=
BACKEND    ?=

haproxy-route-add: ## Add frontend ACL+route to a backend (ACL= ROUTE_HOST= BACKEND= [FRONTEND=HomePrivateServers])
	@if [ -z "$(ACL)" ] || [ -z "$(ROUTE_HOST)" ] || [ -z "$(BACKEND)" ]; then \
		echo "Error: ACL, ROUTE_HOST, and BACKEND are required"; \
		echo "Usage: make haproxy-route-add ACL=myapp ROUTE_HOST=myapp.lamolabs.org BACKEND=myapp"; \
		exit 1; \
	fi
	@$(CLI) haproxy:route-add --frontend "$(FRONTEND)" --acl "$(ACL)" --hostname "$(ROUTE_HOST)" --backend "$(BACKEND)" 2>/dev/null

haproxy-route-delete: ## Remove a frontend ACL+route (ACL= [FRONTEND=HomePrivateServers])
	@if [ -z "$(ACL)" ]; then \
		echo "Error: ACL is required"; \
		echo "Usage: make haproxy-route-delete ACL=myapp"; \
		exit 1; \
	fi
	@$(CLI) haproxy:route-delete --frontend "$(FRONTEND)" --acl "$(ACL)" 2>/dev/null

##@ WireGuard / ProtonVPN

# Expand KILL_SWITCH='a/32 b/32' into repeated --kill-switch flags
_KS_FLAGS = $(foreach ks,$(KILL_SWITCH),--kill-switch $(ks))

# Common wg:provision flags derived from make variables
define _wg_flags
  --tunnel "$(TUNNEL)" \
  --iface-name "$(IFACE)" \
  $(if $(GW),--gateway-name "$(GW)") \
  --gw-group "$(GW_GROUP)" \
  --listen-port "$(LISTEN_PORT)" \
  --mtu "$(MTU)" \
  --monitor-ip "$(MONITOR_IP)" \
  --lan-subnet "$(LAN_SUBNET)" \
  --lan "$(LAN)" \
  $(_KS_FLAGS) \
  $(if $(KS_ALIAS),--ks-alias "$(KS_ALIAS)")
endef

wg-status: ## Show WireGuard tunnel and peer status
	@$(CLI) wg:status

wg-provision: ## Full zero-touch ProtonVPN setup (CONF= KILL_SWITCH='ip/32 ...' [TUNNEL=] [IFACE=] [LISTEN_PORT=] [MONITOR_IP=] [LAN_SUBNET=])
	@if [ -z "$(CONF)" ]; then \
		echo "Error: CONF is required"; \
		echo "Usage: make wg-provision CONF=~/Downloads/protonvpn.conf KILL_SWITCH='192.168.7.6/32'"; \
		exit 1; \
	fi
	@$(CLI) wg:provision "$(CONF)" $(call _wg_flags)

wg-apply: wg-provision ## Alias for wg-provision (backward compat)

wg-dry-run: ## Preview wg-provision without applying changes (same options as wg-provision)
	@if [ -z "$(CONF)" ]; then \
		echo "Error: CONF is required"; \
		echo "Usage: make wg-dry-run CONF=~/Downloads/protonvpn.conf KILL_SWITCH='192.168.7.6/32'"; \
		exit 1; \
	fi
	@$(CLI) wg:provision "$(CONF)" $(call _wg_flags) --dry-run

wg-teardown: ## Remove WireGuard rules, NAT, gateway, and peer ([TUNNEL=ProtonVPN01] [IFACE=PROTONVPN] [GW=] [KS_ALIAS=])
	@$(CLI) wg:teardown \
	  --tunnel "$(TUNNEL)" \
	  --iface-name "$(IFACE)" \
	  $(if $(GW),--gateway-name "$(GW)") \
	  $(if $(KS_ALIAS),--ks-alias "$(KS_ALIAS)")

##@ NordVPN WireGuard

NORDVPN_TOKEN  ?=
NORDVPN_TUNNEL ?= NordVPNWG01
COUNTRY_ID     ?= 228
DRY_RUN       ?=
DELETE_TUNNEL ?=
BULK_FILE     ?=
CERT_NAME     ?=
CERT_FILE     ?=
KEY_FILE      ?=
CERT_TYPE     ?= server
CERT_REFID    ?=
EXPIRING      ?= 30
KEEP_LAST     ?=
OLDER_THAN    ?=
DOMAIN        ?=
DNS_HOOK      ?= dns_cf
MAC           ?=
IP            ?=
HOSTNAME_VAL  ?=

nordvpn-servers: ## List recommended NordVPN WireGuard servers ([COUNTRY_ID=228])
	@$(CLI) nordvpn:servers --country-id "$(COUNTRY_ID)"

nordvpn-creds: ## Fetch NordVPN nordlynx_private_key and VPN credentials ([NORDVPN_TOKEN=] falls back to .env)
	@$(CLI) nordvpn:creds $(if $(NORDVPN_TOKEN),--token "$(NORDVPN_TOKEN)")

nordvpn-rotate-wg: ## Rotate NordVPN WireGuard to lowest-load server ([COUNTRY_ID=228] [NORDVPN_TUNNEL=NordVPNWG01] [GW_NAME=NORDVPNWG_GW] [DRY_RUN=1] [FORCE=1])
	@$(CLI) nordvpn:rotate-wg \
	  --country-id "$(COUNTRY_ID)" \
	  --tunnel "$(NORDVPN_TUNNEL)" \
	  $(if $(GW_NAME),--gateway-name "$(GW_NAME)") \
	  $(if $(DRY_RUN),--dry-run) \
	  $(if $(FORCE),--force)

nordvpn-teardown-wg: ## Remove NordVPN WireGuard rules, NAT, gateway, peer ([NORDVPN_TUNNEL=NordVPNWG01] [IFACE=NORDVPNWG] [GW=] [DELETE_TUNNEL=1])
	@$(CLI) nordvpn:teardown-wg \
	  --tunnel "$(NORDVPN_TUNNEL)" \
	  $(if $(IFACE),--iface-name "$(IFACE)") \
	  $(if $(GW),--gateway-name "$(GW)") \
	  $(if $(DELETE_TUNNEL),--delete-tunnel)

##@ Firewall Rules

# Shared vars (also used by alias targets below)
NAME   ?=
HOST   ?=
DETAIL ?=
TYPE   ?= host

# Rule-specific vars (prefixed with RULE_ to avoid collision with WireGuard defaults)
RULE_ID    ?=
RULE_TYPE  ?=
RULE_IFACE ?=
RULE_SRC   ?= any
RULE_SPORT ?=
RULE_DEST  ?= any
RULE_DPORT ?=
RULE_PROTO ?=
RULE_IPVER ?= inet
RULE_GW    ?=
RULE_TAG   ?=
RULE_DESC  ?=

fw-rule-list: ## List firewall rules ([FILTER=] [RULE_IFACE=lan|wan] [RULE_TYPE=pass|block])
	@$(CLI) fw-rule:list \
	  $(if $(FILTER),--filter "$(FILTER)") \
	  $(if $(RULE_IFACE),--interface "$(RULE_IFACE)") \
	  $(if $(RULE_TYPE),--type "$(RULE_TYPE)")

fw-rule-add: ## Add a firewall rule (RULE_TYPE= RULE_IFACE= [RULE_SRC=any] [RULE_DEST=any] [RULE_PROTO=] [RULE_GW=] [RULE_DESC=])
	@if [ -z "$(RULE_TYPE)" ] || [ -z "$(RULE_IFACE)" ]; then \
		echo "Error: RULE_TYPE and RULE_IFACE are required"; \
		echo "Usage: make fw-rule-add RULE_TYPE=pass RULE_IFACE=lan RULE_SRC=MyAlias RULE_GW=NordVPN_WG_GWGrp RULE_DESC='My rule'"; \
		exit 1; \
	fi
	@$(CLI) fw-rule:add \
	  --type "$(RULE_TYPE)" \
	  --interface "$(RULE_IFACE)" \
	  --source "$(RULE_SRC)" \
	  --destination "$(RULE_DEST)" \
	  --ip-version "$(RULE_IPVER)" \
	  $(if $(RULE_SPORT),--source-port "$(RULE_SPORT)") \
	  $(if $(RULE_DPORT),--dest-port "$(RULE_DPORT)") \
	  $(if $(RULE_PROTO),--protocol "$(RULE_PROTO)") \
	  $(if $(RULE_GW),--gateway "$(RULE_GW)") \
	  $(if $(RULE_TAG),--tag "$(RULE_TAG)") \
	  $(if $(RULE_DESC),--description "$(RULE_DESC)")

fw-rule-delete: ## Delete a firewall rule (RULE_ID= or RULE_DESC=)
	@if [ -z "$(RULE_ID)" ] && [ -z "$(RULE_DESC)" ]; then \
		echo "Error: RULE_ID or RULE_DESC is required"; \
		echo "Usage: make fw-rule-delete RULE_ID=15"; \
		echo "       make fw-rule-delete RULE_DESC='my rule description'"; \
		exit 1; \
	fi
	@$(CLI) fw-rule:delete \
	  $(if $(RULE_ID),--id "$(RULE_ID)") \
	  $(if $(RULE_DESC),--description "$(RULE_DESC)")

fw-rule-update: ## Update a firewall rule (RULE_ID= or RULE_DESC=, then any of: RULE_TYPE= RULE_IFACE= RULE_SRC= RULE_DEST= RULE_PROTO= RULE_GW= ENABLE=1 DISABLE=1)
	@if [ -z "$(RULE_ID)" ] && [ -z "$(RULE_DESC)" ]; then \
		echo "Error: RULE_ID or RULE_DESC is required"; \
		exit 1; \
	fi
	@$(CLI) fw-rule:update \
	  $(if $(RULE_ID),--id "$(RULE_ID)") \
	  $(if $(RULE_DESC),--description "$(RULE_DESC)") \
	  $(if $(RULE_TYPE),--type "$(RULE_TYPE)") \
	  $(if $(RULE_IFACE),--interface "$(RULE_IFACE)") \
	  $(if $(RULE_SRC),--source "$(RULE_SRC)") \
	  $(if $(RULE_DEST),--destination "$(RULE_DEST)") \
	  $(if $(RULE_PROTO),--protocol "$(RULE_PROTO)") \
	  $(if $(RULE_GW),--gateway "$(RULE_GW)") \
	  $(if $(ENABLE),--enable) \
	  $(if $(DISABLE),--disable)

##@ NAT Port Forwards

nat-list: ## List NAT port forward rules ([FILTER=])
	@$(CLI) nat:list $(if $(FILTER),--filter "$(FILTER)")

nat-add: ## Add a NAT port forward rule (NAT_PORT= NAT_TARGET= [NAT_PROTO=tcp/udp] [NAT_IFACE=wan] [NAT_LOCAL_PORT=] [NAT_DESC=] [ADD_FW_RULE=1])
	@if [ -z "$(NAT_PORT)" ] || [ -z "$(NAT_TARGET)" ]; then \
		echo "Error: NAT_PORT and NAT_TARGET are required"; \
		echo "Usage: make nat-add NAT_PORT=51413 NAT_TARGET=192.168.13.10 NAT_DESC='Transmission' ADD_FW_RULE=1"; \
		exit 1; \
	fi
	@$(CLI) nat:add \
	  --dest-port "$(NAT_PORT)" \
	  --target "$(NAT_TARGET)" \
	  $(if $(NAT_PROTO),--protocol "$(NAT_PROTO)") \
	  $(if $(NAT_IFACE),--interface "$(NAT_IFACE)") \
	  $(if $(NAT_LOCAL_PORT),--local-port "$(NAT_LOCAL_PORT)") \
	  $(if $(NAT_DESC),--description "$(NAT_DESC)") \
	  $(if $(ADD_FW_RULE),--add-firewall-rule)

nat-delete: ## Delete a NAT port forward rule (NAT_ID= or NAT_DESC=)
	@if [ -z "$(NAT_ID)" ] && [ -z "$(NAT_DESC)" ]; then \
		echo "Error: NAT_ID or NAT_DESC is required"; \
		echo "Usage: make nat-delete NAT_ID=14"; \
		echo "       make nat-delete NAT_DESC='Transmission torrent client'"; \
		exit 1; \
	fi
	@$(CLI) nat:delete \
	  $(if $(NAT_ID),--id "$(NAT_ID)") \
	  $(if $(NAT_DESC),--description "$(NAT_DESC)")

##@ Firewall Aliases

# Alias name for kill-switch hosts vars

fw-alias-list: ## List pfSense firewall aliases ([FILTER=])
	@$(CLI) fw-alias:list $(if $(FILTER),--filter "$(FILTER)")

fw-alias-create: ## Create or update a firewall alias (NAME= [TYPE=host] [HOST='ip1 ip2'] [DESC=])
	@if [ -z "$(NAME)" ]; then \
		echo "Error: NAME is required"; \
		echo "Usage: make fw-alias-create NAME=NordVPN_KS_Hosts HOST='192.168.7.6' DESC='NordVPN kill-switch hosts'"; \
		exit 1; \
	fi
	@$(CLI) fw-alias:create --name "$(NAME)" --type "$(TYPE)" \
	  $(if $(DESC),--description "$(DESC)") \
	  $(foreach h,$(HOST),--host $(h))

fw-alias-add-host: ## Add a host to a firewall alias (NAME= HOST= [DETAIL=])
	@if [ -z "$(NAME)" ] || [ -z "$(HOST)" ]; then \
		echo "Error: NAME and HOST are required"; \
		echo "Usage: make fw-alias-add-host NAME=NordVPN_KS_Hosts HOST=192.168.7.7 DETAIL='pi-vpn2'"; \
		exit 1; \
	fi
	@$(CLI) fw-alias:add-host --name "$(NAME)" --host "$(HOST)" $(if $(DETAIL),--detail "$(DETAIL)")

fw-alias-remove-host: ## Remove a host from a firewall alias (NAME= HOST=)
	@if [ -z "$(NAME)" ] || [ -z "$(HOST)" ]; then \
		echo "Error: NAME and HOST are required"; \
		echo "Usage: make fw-alias-remove-host NAME=NordVPN_KS_Hosts HOST=192.168.7.7"; \
		exit 1; \
	fi
	@$(CLI) fw-alias:remove-host --name "$(NAME)" --host "$(HOST)"

fw-alias-delete: ## Delete a firewall alias (NAME=)
	@if [ -z "$(NAME)" ]; then \
		echo "Error: NAME is required"; \
		echo "Usage: make fw-alias-delete NAME=NordVPN_KS_Hosts"; \
		exit 1; \
	fi
	@$(CLI) fw-alias:delete --name "$(NAME)"

fw-alias-sync: ## Dry-run sync aliases.yml to pfSense (use APPLY=1 to push changes)
	@$(CLI) fw-alias:sync $(if $(FILE),--file "$(FILE)") $(if $(NAME),--name "$(NAME)") $(if $(APPLY),--apply)

fw-alias-export: ## Export pfSense aliases to aliases.yml (FILE= to override output path)
	@$(CLI) fw-alias:export-config $(if $(FILE),--file "$(FILE)") $(if $(FILTER),--filter "$(FILTER)")

##@ Bulk Operations

bulk-import: ## Import services/DNS/HAProxy from JSON or CSV (BULK_FILE= [DRY_RUN=1])
	@if [ -z "$(BULK_FILE)" ]; then \
		echo "Error: BULK_FILE is required"; \
		echo "Usage: make bulk-import BULK_FILE=services.json"; \
		echo "       make bulk-import BULK_FILE=services.json DRY_RUN=1"; \
		exit 1; \
	fi
	@$(CLI) bulk:import "$(BULK_FILE)" $(if $(DRY_RUN),--dry-run)

OUT           ?= snapshot.json

bulk-export: ## Export DNS + HAProxy config to JSON ([OUT=snapshot.json])
	@$(CLI) bulk:export --output "$(OUT)"
	@echo "Re-import with: make bulk-import BULK_FILE=$(OUT)"

##@ DHCP

dhcp-list: ## List DHCP static mappings ([IFACE=lan] [FILTER=])
	@$(CLI) dhcp:list \
	  $(if $(IFACE),--interface "$(IFACE)") \
	  $(if $(FILTER),--filter "$(FILTER)")

dhcp-add: ## Add a DHCP static mapping (IFACE= MAC= [IP=] [HOSTNAME_VAL=] [DESC=] [GW=])
	@if [ -z "$(IFACE)" ] || [ -z "$(MAC)" ]; then \
		echo "Error: IFACE and MAC are required"; \
		echo "Usage: make dhcp-add IFACE=lan MAC=aa:bb:cc:dd:ee:ff IP=192.168.7.50 HOSTNAME_VAL=mydevice"; \
		exit 1; \
	fi
	@$(CLI) dhcp:add \
	  --interface "$(IFACE)" \
	  --mac "$(MAC)" \
	  $(if $(IP),--ip "$(IP)") \
	  $(if $(HOSTNAME_VAL),--hostname "$(HOSTNAME_VAL)") \
	  $(if $(DESC),--description "$(DESC)") \
	  $(if $(GW),--gateway "$(GW)")

dhcp-update: ## Update a DHCP static mapping (IFACE= MAC= [IP=] [HOSTNAME_VAL=] [DESC=] [GW=])
	@if [ -z "$(IFACE)" ] || [ -z "$(MAC)" ]; then \
		echo "Error: IFACE and MAC are required"; \
		exit 1; \
	fi
	@$(CLI) dhcp:update \
	  --interface "$(IFACE)" \
	  --mac "$(MAC)" \
	  $(if $(IP),--ip "$(IP)") \
	  $(if $(HOSTNAME_VAL),--hostname "$(HOSTNAME_VAL)") \
	  $(if $(DESC),--description "$(DESC)") \
	  $(if $(GW),--gateway "$(GW)")

dhcp-delete: ## Delete a DHCP static mapping (IFACE= MAC=)
	@if [ -z "$(IFACE)" ] || [ -z "$(MAC)" ]; then \
		echo "Error: IFACE and MAC are required"; \
		echo "Usage: make dhcp-delete IFACE=lan MAC=aa:bb:cc:dd:ee:ff"; \
		exit 1; \
	fi
	@$(CLI) dhcp:delete --interface "$(IFACE)" --mac "$(MAC)"

dhcp-wol: ## Wake a device via WoL or ADB (HOSTNAME= or IP= or MAC=; ADB=1 for ADB wake)
	@if [ -z "$(HOSTNAME)" ] && [ -z "$(IP)" ] && [ -z "$(MAC)" ]; then \
		echo "Error: HOSTNAME, IP, or MAC is required"; \
		echo "Usage: make dhcp-wol HOSTNAME=mydevice"; \
		echo "       make dhcp-wol HOSTNAME=mydevice ADB=1"; \
		exit 1; \
	fi
	@$(CLI) dhcp:wol \
		$(if $(HOSTNAME),--hostname "$(HOSTNAME)") \
		$(if $(IP),--ip "$(IP)") \
		$(if $(MAC),--mac "$(MAC)") \
		$(if $(ADB),--adb)

cert-renew-wildcard: ## Renew wildcard cert via acme.sh and import into pfSense (DOMAIN= CERT_NAME= [DNS_HOOK=dns_cf])
	@if [ -z "$(DOMAIN)" ] || [ -z "$(CERT_NAME)" ]; then \
		echo "Error: DOMAIN and CERT_NAME are required"; \
		echo "Usage: make cert-renew-wildcard DOMAIN=example.com CERT_NAME=wildcard-example"; \
		exit 1; \
	fi
	@DOMAIN="$(DOMAIN)" CERT_NAME="$(CERT_NAME)" DNS_HOOK="$(DNS_HOOK)" \
	  sh scripts/renew-wildcard-cert.sh

##@ Avahi mDNS

avahi-show: ## Show current Avahi config (interfaces, reflector, IPv6 settings)
	@$(CLI) avahi:show

avahi-configure: ## Apply IPv4-only Avahi config (fixes cross-VLAN Nest Hub discovery)
	@$(CLI) avahi:configure

##@ Service Watchdog

watchdog-list: ## List pfSense Service Watchdog entries
	@$(CLI) watchdog:list

watchdog-add: ## Add service to Watchdog (NAME= [DESCRIPTION=])
	@if [ -z "$(NAME)" ]; then echo "Error: NAME is required"; exit 1; fi
	@$(CLI) watchdog:add --name "$(NAME)" $(if $(DESCRIPTION),--description "$(DESCRIPTION)")

watchdog-remove: ## Remove service from Watchdog (NAME=)
	@if [ -z "$(NAME)" ]; then echo "Error: NAME is required"; exit 1; fi
	@$(CLI) watchdog:remove --name "$(NAME)"

##@ Diagnostics

optics-show: ## Show SFP+ transceiver DDM diagnostics ([IFACE=igb0])
	@$(CLI) optics:show $(if $(IFACE),--interface "$(IFACE)")

##@ Certificates

cert-list: ## List certificates with expiry info ([FILTER=] [EXPIRING=<days>])
	@$(CLI) cert:list \
	  $(if $(FILTER),--filter "$(FILTER)") \
	  $(if $(EXPIRING),--expiring "$(EXPIRING)")

cert-import: ## Import a cert+key pair (CERT_NAME= CERT_FILE= KEY_FILE= [CERT_TYPE=server|user])
	@if [ -z "$(CERT_NAME)" ] || [ -z "$(CERT_FILE)" ] || [ -z "$(KEY_FILE)" ]; then \
		echo "Error: CERT_NAME, CERT_FILE, and KEY_FILE are required"; \
		echo "Usage: make cert-import CERT_NAME=mysite CERT_FILE=mysite.crt KEY_FILE=mysite.key"; \
		exit 1; \
	fi
	@$(CLI) cert:import \
	  --name "$(CERT_NAME)" \
	  --cert "$(CERT_FILE)" \
	  --key  "$(KEY_FILE)" \
	  --type "$(CERT_TYPE)"

cert-delete: ## Delete a certificate (CERT_NAME= or CERT_REFID=)
	@if [ -z "$(CERT_NAME)" ] && [ -z "$(CERT_REFID)" ]; then \
		echo "Error: CERT_NAME or CERT_REFID is required"; \
		echo "Usage: make cert-delete CERT_NAME=mysite"; \
		echo "       make cert-delete CERT_REFID=6789abc123"; \
		exit 1; \
	fi
	@$(CLI) cert:delete \
	  $(if $(CERT_NAME),--name "$(CERT_NAME)") \
	  $(if $(CERT_REFID),--refid "$(CERT_REFID)")

cert-check: ## Exit 1 if any cert expires within EXPIRING days — for monitoring (default: 30)
	@$(CLI) cert:check --expiring "$(EXPIRING)"

CERT_CHECK_SCHEDULE ?= 0 8 * * *
CERT_CHECK_LOG      ?= /tmp/pfsense-cert-check.log

cert-check-schedule: ## Install a daily cron to alert on expiring certs (EXPIRING=30 [CERT_CHECK_SCHEDULE="0 8 * * *"])
	@JOB="$(CERT_CHECK_SCHEDULE) cd $(CURDIR) && EXPIRING=$(EXPIRING) LOG_FILE=$(CERT_CHECK_LOG) sh scripts/check-certs.sh"; \
	( crontab -l 2>/dev/null | grep -v 'check-certs'; echo "$$JOB" ) | crontab -
	@echo "Installed cron: $(CERT_CHECK_SCHEDULE)"
	@echo "Logs: $(CERT_CHECK_LOG)"
	@echo "Run 'make cert-check-cron-status' to verify"

cert-check-unschedule: ## Remove the cert check cron job
	@crontab -l 2>/dev/null | grep -v 'check-certs' | crontab - || true
	@echo "Removed cert check cron job"

cert-check-cron-status: ## Show current cert check cron job (if any)
	@crontab -l 2>/dev/null | grep 'check-certs' || echo "(no cert check cron installed)"

cert-renew: ## Renew an internally-generated certificate (CERT_NAME= or CERT_REFID=)
	@if [ -z "$(CERT_NAME)" ] && [ -z "$(CERT_REFID)" ]; then \
		echo "Error: CERT_NAME or CERT_REFID is required"; \
		echo "Usage: make cert-renew CERT_NAME=mysite"; \
		exit 1; \
	fi
	@$(CLI) cert:renew \
	  $(if $(CERT_NAME),--name "$(CERT_NAME)") \
	  $(if $(CERT_REFID),--refid "$(CERT_REFID)")

##@ Configuration History

config-history: ## List pfSense config history revisions ([LIMIT=N])
	@$(CLI) config:history $(if $(LIMIT),--limit "$(LIMIT)")

config-history-prune: ## Prune old config history revisions (OLDER_THAN=<days> or KEEP_LAST=<n>)
	@if [ -z "$(OLDER_THAN)" ] && [ -z "$(KEEP_LAST)" ]; then \
		echo "Error: OLDER_THAN or KEEP_LAST is required"; \
		echo "Usage: make config-history-prune OLDER_THAN=30   # delete revisions older than 30 days"; \
		echo "       make config-history-prune KEEP_LAST=20    # keep 20 most recent, delete rest"; \
		exit 1; \
	fi
	@$(CLI) config:history-prune \
	  $(if $(OLDER_THAN),--older-than "$(OLDER_THAN)") \
	  $(if $(KEEP_LAST),--keep-last "$(KEEP_LAST)")

PRUNE_SCHEDULE ?= 0 3 * * *
PRUNE_LOG      ?= /tmp/pfsense-config-prune.log

config-history-schedule: ## Install a daily cron to auto-prune config history (KEEP_LAST=20 [OLDER_THAN=] [PRUNE_SCHEDULE="0 3 * * *"])
	@JOB="$(PRUNE_SCHEDULE) cd $(CURDIR) && KEEP_LAST=$(KEEP_LAST) OLDER_THAN=$(OLDER_THAN) LOG_FILE=$(PRUNE_LOG) sh scripts/prune-config-history.sh"; \
	( crontab -l 2>/dev/null | grep -v 'prune-config-history'; echo "$$JOB" ) | crontab -
	@echo "Installed cron: $(PRUNE_SCHEDULE)"
	@echo "Logs: $(PRUNE_LOG)"
	@echo "Run 'make config-history-cron-status' to verify"

config-history-unschedule: ## Remove the config history prune cron job
	@crontab -l 2>/dev/null | grep -v 'prune-config-history' | crontab - || true
	@echo "Removed config history prune cron job"

config-history-cron-status: ## Show current config history prune cron job (if any)
	@crontab -l 2>/dev/null | grep 'prune-config-history' || echo "(no config history prune cron installed)"

##@ USB Backup

USB_DEV         ?= da0s1
KEEP_LAST       ?= 30
BACKUP_SCHEDULE ?= 0 * * * *

backup-usb-status: ## Check USB device, mount state, and existing backup files on pfSense
	@$(CLI) backup:status --usb-dev "$(USB_DEV)"

backup-usb-now: ## Run a config backup to USB immediately ([USB_DEV=da0s1] [KEEP_LAST=30])
	@$(CLI) backup:now --usb-dev "$(USB_DEV)" --keep-last "$(KEEP_LAST)"

backup-usb-install: ## Deploy backup script to USB and install cron on pfSense ([USB_DEV=da0s1] [KEEP_LAST=30] [BACKUP_SCHEDULE="0 * * * *"])
	@$(CLI) backup:install \
	  --usb-dev "$(USB_DEV)" \
	  --keep-last "$(KEEP_LAST)" \
	  --schedule "$(BACKUP_SCHEDULE)"

backup-usb-cache-pkgs: ## Download RESTAPI pkg + rsync to USB pkgs/ for offline recovery ([USB_DEV=da0s1])
	@$(CLI) backup:cache-pkgs --usb-dev "$(USB_DEV)"

backup-usb-readme: ## Refresh RECOVERY.md and install-api.sh on the USB ([USB_DEV=da0s1] [KEEP_LAST=30] [BACKUP_SCHEDULE="0 * * * *"])
	@$(CLI) backup:readme \
	  --usb-dev "$(USB_DEV)" \
	  --keep-last "$(KEEP_LAST)" \
	  --schedule "$(BACKUP_SCHEDULE)"

##@ Infrastructure

build: ## Build the container image
	$(if $(CONTAINER_RUNTIME),$(CONTAINER_RUNTIME) build -t pfsense-cli .,echo "No container runtime found (podman/docker) — nothing to build")

test-api: ## Test pfSense API connectivity
	@echo "Testing pfSense API connection..."
	@$(if $(CONTAINER_RUNTIME),\
	  $(CONTAINER_RUNTIME) run --rm --env-file .env --entrypoint sh pfsense-cli -c 'echo "Host: $$PFSENSE_HOST" && echo "Testing API endpoint: $$PFSENSE_HOST/api/v2/system/api" && echo "" && apk add --quiet curl > /dev/null 2>&1 && RESPONSE=$$(curl -s -k -w "\n%{http_code}" -H "x-api-key: $$PFSENSE_API_SECRET" $$PFSENSE_HOST/api/v2/system/api) && HTTP_CODE=$$(echo "$$RESPONSE" | tail -n1) && BODY=$$(echo "$$RESPONSE" | head -n-1) && echo "$$BODY" | head -20 && echo "" && if [ "$$HTTP_CODE" = "200" ]; then echo "✓ API is accessible!"; else echo "✗ API returned HTTP $$HTTP_CODE"; exit 1; fi',\
	  echo "No container runtime found — cannot run test-api without podman or docker")

check-version: ## Check pfSense version and API status
	@echo "Checking pfSense version and available endpoints..."
	@$(if $(CONTAINER_RUNTIME),\
	  $(CONTAINER_RUNTIME) run --rm --env-file .env --entrypoint sh pfsense-cli -c 'apk add --quiet curl > /dev/null 2>&1 && echo "Testing various API endpoints:" && echo "" && echo "1. Version:" && curl -s -k -w " [HTTP %{http_code}]\n" -H "x-api-key: $$PFSENSE_API_SECRET" $$PFSENSE_HOST/api/v2/system/version -o /dev/null && echo "" && echo "2. API status:" && curl -s -k -w " [HTTP %{http_code}]\n" -H "x-api-key: $$PFSENSE_API_SECRET" $$PFSENSE_HOST/api/v2/system/api -o /dev/null',\
	  echo "No container runtime found — cannot run check-version without podman or docker")

cli-help: ## Show CLI command help (--help output)
	@$(CLI) --help

clean: ## Remove container image
	$(if $(CONTAINER_RUNTIME),$(CONTAINER_RUNTIME) rmi pfsense-cli 2>/dev/null || true,echo "No container runtime found — nothing to clean")

.DEFAULT:
	@:
