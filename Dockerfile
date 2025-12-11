FROM ghcr.io/puppeteer/puppeteer:21.5.0

# Skip downloading Chrome logic since we use the installed one
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true \
    PUPPETEER_EXECUTABLE_PATH=/usr/bin/google-chrome-stable

WORKDIR /usr/src/app

# Copy package files
COPY package*.json ./
# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Expose port (Digital Ocean expects this, though App Platform handles mapping)
EXPOSE 3001

CMD [ "node", "server.js" ]
