#!/bin/bash

# --- Configuration ---

# Base directory where the project structure will be created
# Change this to your desired location, e.g., "$HOME/MyNewProject"
BASE_DIR="$HOME/Desktop/MyNodeProject"

# --- Script Logic ---

echo "Starting project structure generation..."
echo "Base directory: $BASE_DIR"

# Create the base directory if it doesn't exist
mkdir -p "$BASE_DIR" || { echo "Error: Could not create base directory $BASE_DIR"; exit 1; }

# Change to the base directory
cd "$BASE_DIR" || { echo "Error: Could not change to base directory $BASE_DIR"; exit 1; }

echo "Creating 'src/' directory and its subdirectories..."
mkdir -p src/{config,controllers,routes,services,models,utils,sockets} || { echo "Error creating src subdirectories."; exit 1; }

echo "Creating files within 'src/'..."
touch src/app.ts src/server.ts || { echo "Error creating files in src/."; exit 1; }

echo "Creating top-level files..."
touch .env tsconfig.json package.json README.md || { echo "Error creating top-level files."; exit 1; }

# Optional: Add placeholder content to some files
echo "# Project README" > README.md
echo "PORT=3000" > .env
echo "export default {} // Placeholder" > src/app.ts
echo "export default {} // Placeholder" > src/server.ts
echo "{}" > tsconfig.json
echo "{}" > package.json


echo "Generation complete!"
echo "Your new project structure is in: $BASE_DIR"
echo ""
echo "You can verify the structure by running 'ls -R $BASE_DIR' in your terminal."