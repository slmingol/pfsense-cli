FROM node:26-slim

RUN apt-get update && apt-get install -y --no-install-recommends adb && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy application files
COPY . .

# Make CLI executable
RUN chmod +x /app/cli.js

# Set the entrypoint to the CLI
ENTRYPOINT ["node", "/app/cli.js"]
