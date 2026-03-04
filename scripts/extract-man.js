const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const COMMANDS_FILE = path.join(__dirname, '..', 'commands.md');
const OS_TYPE = process.argv[2] || '';
const OUTPUT_DIR = OS_TYPE ? path.join(__dirname, '..', OS_TYPE, 'man_files') : path.join(__dirname, '..', 'man_files');

// Ensure output directory exists
if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

function extractCommands(filePath) {
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n');
    const commands = [];
    let currentCategory = 'Miscellaneous';

    for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith('## ')) {
            currentCategory = trimmed.replace('## ', '').trim().replace(/\//g, '-');
        } else if (trimmed.startsWith('|') && !trimmed.includes('---') && !trimmed.includes('| Command |')) {
            const parts = trimmed.split('|').map(p => p.trim()).filter(p => p.length > 0);
            if (parts.length >= 2) {
                commands.push({ name: parts[0], description: parts[1], category: currentCategory });
            }
        }
    }
    return commands;
}

function getManPage(command) {
    try {
        console.log(`Extracting man page for: ${command}...`);
        const output = execSync(`man ${command} | col -b`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
        return output;
    } catch (error) {
        console.warn(`Warning: Could not get man page for ${command}. Error: ${error.message}`);
        return null;
    }
}

const commands = extractCommands(COMMANDS_FILE);
console.log(`Found ${commands.length} commands to process.`);

for (const cmdObj of commands) {
    const cmd = cmdObj.name;
    const categoryDir = path.join(OUTPUT_DIR, cmdObj.category);

    if (!fs.existsSync(categoryDir)) {
        fs.mkdirSync(categoryDir, { recursive: true });
    }

    const outputPath = path.join(categoryDir, `${cmd}.md`);

    if (fs.existsSync(outputPath)) {
        console.log(`Skipping ${cmd}, file already exists in ${cmdObj.category}`);
        continue;
    }

    const manContent = getManPage(cmd);
    if (manContent) {
        fs.writeFileSync(outputPath, manContent);
        console.log(`Saved: ${outputPath}`);
    }
}

console.log('Done!');
