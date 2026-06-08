# Use the official Node.js image.
FROM node:20-alpine

# Set the working directory inside the container.
WORKDIR /app

# Copy package files and install dependencies.
COPY package*.json ./
RUN npm ci

# Copy all project files.
COPY . .

# Build the Next.js production app.
RUN npm run build

# Expose the port Next.js runs on.
EXPOSE 3000

# Start the Next.js server.
CMD ["npm", "start", "--", "-H", "0.0.0.0", "-p", "3000"]
