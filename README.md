# MCP Man Tools

Automate the conversion of Linux `man` pages into `tty.ai` compatible tool definitions, organized by category.

## Structure

- `commands.md`: The master list of categorized Linux commands and descriptions.
- `man_files/`: Category-specific subdirectories containing raw manual text in Markdown.
- `tools/`: Category-based JSON files, each containing a list of `tty.ai` compatible tool definitions.
- `scripts/`:
  - `extract-man.js`: Extracts manual content for all commands in `commands.md`.
  - `generate-tools.js`: Parses extracted manuals into categorized JSON tool lists.
  - `parse-cheat-sheet.js`: Utility to batch-import and categorize commands from external sources.

## Usage

1. **Add Commands**: List the commands and descriptions in `commands.md` under the appropriate `## Category` header.
2. **Extract Manuals**: 
   ```bash
   node scripts/extract-man.js
   ```
   This will populate `man_files/` with organized `.md` files.
3. **Generate Tools**:
   ```bash
   node scripts/generate-tools.js
   ```
   This will produce categorized JSON arrays in the `tools/` directory.

## Features

- **500+ Commands**: Pre-populated with a comprehensive list of Linux utilities.
- **Auto-Categorization**: Tools are grouped logically (e.g., Networking, Process Management).
- **Graceful Recovery**: Scripts skip missing manuals and handle non-standard man page formats.
- **Bulk Output**: Generates one JSON file per category for easy integration.
