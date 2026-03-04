const fs = require('fs');
const path = require('path');

const OS_TYPE = process.argv[2] || '';
const MAN_DIR = OS_TYPE ? path.join(__dirname, '..', OS_TYPE, 'man_files') : path.join(__dirname, '..', 'man_files');
const TOOLS_DIR = OS_TYPE ? path.join(__dirname, '..', OS_TYPE, 'tools') : path.join(__dirname, '..', 'tools');

// Ensure tools directory exists
if (!fs.existsSync(TOOLS_DIR)) {
    fs.mkdirSync(TOOLS_DIR, { recursive: true });
}

function getCommandMetadata(commandsFilePath) {
    const content = fs.readFileSync(commandsFilePath, 'utf8');
    const lines = content.split('\n');
    const metadata = {};
    let currentCategory = 'Miscellaneous';

    for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith('## ')) {
            currentCategory = trimmed.replace('## ', '').trim();
        } else if (trimmed.startsWith('|') && !trimmed.includes('---') && !trimmed.includes('| Command |')) {
            const parts = trimmed.split('|').map(p => p.trim()).filter(p => p.length > 0);
            if (parts.length >= 1) {
                metadata[parts[0]] = {
                    category: currentCategory,
                    shortDescription: parts[1] || ''
                };
            }
        }
    }
    return metadata;
}

const commandMetadata = getCommandMetadata(path.join(__dirname, '..', 'commands.md'));

function parseManFile(filePath, metadata) {
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n');
    const commandName = path.basename(filePath, '.md');
    const cmdMeta = metadata[commandName] || { category: 'Miscellaneous', shortDescription: '' };

    let description = cmdMeta.shortDescription;
    let synopsis = '';
    let inDescription = false;
    let inSynopsis = false;

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();

        if (line === 'NAME') {
            const nextLine = lines[i + 1] ? lines[i + 1].trim() : '';
            if (nextLine.includes('–') || nextLine.includes('-')) {
                const manDesc = nextLine.split(/[–-]/).slice(1).join('-').trim();
                if (manDesc) description = manDesc;
            }
        }

        if (line === 'SYNOPSIS') {
            inSynopsis = true;
            continue;
        }

        if (line === 'DESCRIPTION') {
            inSynopsis = false;
            inDescription = true;
            continue;
        }

        if (inSynopsis && line !== '' && !line.match(/^[A-Z ]+$/)) {
            synopsis += (synopsis ? ' ' : '') + line;
        }

        if (inDescription && line !== '' && !line.match(/^[A-Z ]+$/)) {
            if (description === '' || description.length < 100) {
                description += (description ? ' ' : '') + line;
            }
        }

        if ((inDescription || inSynopsis) && line.match(/^[A-Z ]{2,}$/) && !['NAME', 'SYNOPSIS', 'DESCRIPTION'].includes(line)) {
            inDescription = false;
            inSynopsis = false;
        }
    }

    return {
        name: commandName,
        category: cmdMeta.category,
        description: description || `Linux ${commandName} command`,
        parameters: {
            type: "object",
            properties: {
                args: {
                    type: "string",
                    description: `Arguments and options for ${commandName}. Synopsis: ${synopsis}`
                }
            },
            required: []
        }
    };
}

function walkDir(dir, callback) {
    fs.readdirSync(dir).forEach(f => {
        let dirPath = path.join(dir, f);
        let isDirectory = fs.statSync(dirPath).isDirectory();
        isDirectory ? walkDir(dirPath, callback) : callback(path.join(dir, f));
    });
}

console.log(`Searching for man files in: ${MAN_DIR}`);
const manFiles = [];
walkDir(MAN_DIR, (filePath) => {
    if (filePath.endsWith('.md')) manFiles.push(filePath);
});

console.log(`Found ${manFiles.length} man files to process.`);

const toolsByCategory = {};

for (const filePath of manFiles) {
    const toolDef = parseManFile(filePath, commandMetadata);
    const category = toolDef.category;

    if (!toolsByCategory[category]) {
        toolsByCategory[category] = [];
    }

    toolsByCategory[category].push(toolDef);
}

for (const [category, tools] of Object.entries(toolsByCategory)) {
    const safeCategoryName = category.replace(/\//g, '-');
    const outputPath = path.join(TOOLS_DIR, `${safeCategoryName}.json`);
    fs.writeFileSync(outputPath, JSON.stringify(tools, null, 2));
    console.log(`Generated category file: ${outputPath} [${tools.length} tools]`);
}


console.log('Done!');
