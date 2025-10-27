# Use Node.js LTS (Long Term Support) as base image
FROM node:18-slim

# Create app directory
WORKDIR /usr/src/app

# Install app dependencies
# Copy package files first to leverage Docker cache
COPY package*.json ./
COPY client/package*.json ./client/

# Install dependencies for both server and client
RUN npm install
RUN cd client && npm install

# Copy app source
COPY . .

# Build the React client
RUN cd client && npm run build
# Optional: remove client/node_modules to reduce image size
RUN rm -rf client/node_modules

# Expose the port the app runs on
EXPOSE 3001

# Command to run the app
CMD ["node", "act.js"]