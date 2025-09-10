# Use a small official Node image
FROM node:18-slim

# Set working directory inside the container
WORKDIR /usr/src/app

# Copy package.json first (so install step can be cached)
COPY package*.json ./

# Install only production dependencies
RUN npm install --only=production

# Copy the rest of the app
COPY . .

# Expose the port your app runs on (adjust if not 3000)
EXPOSE 3000

# Run the server
CMD ["node", "server.js"]