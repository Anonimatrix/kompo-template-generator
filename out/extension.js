"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deactivate = exports.activate = void 0;
const vscode = __importStar(require("vscode"));
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
function activate(context) {
    // Register commands
    let modalCommand = vscode.commands.registerCommand('kompo.generateModal', (uri) => {
        generateKompoFile('modal', uri);
    });
    let formCommand = vscode.commands.registerCommand('kompo.generateForm', (uri) => {
        generateKompoFile('form', uri);
    });
    let tableCommand = vscode.commands.registerCommand('kompo.generateTable', (uri) => {
        generateKompoFile('table', uri);
    });
    context.subscriptions.push(modalCommand, formCommand, tableCommand);
}
exports.activate = activate;
async function generateKompoFile(type, uri) {
    try {
        let targetPath;
        if (uri && uri.fsPath) {
            targetPath = uri.fsPath;
        }
        else {
            const workspaceFolders = vscode.workspace.workspaceFolders;
            if (!workspaceFolders) {
                vscode.window.showErrorMessage('No workspace folder found');
                return;
            }
            targetPath = workspaceFolders[0].uri.fsPath;
        }
        // Ensure target path exists and is a directory
        if (!fs.existsSync(targetPath)) {
            vscode.window.showErrorMessage(`Target path does not exist: ${targetPath}`);
            return;
        }
        const stat = fs.statSync(targetPath);
        if (!stat.isDirectory()) {
            vscode.window.showErrorMessage(`Target path is not a directory: ${targetPath}`);
            return;
        }
        // Get class name from user
        const className = await vscode.window.showInputBox({
            prompt: `Enter the ${type} class name (e.g., UserProfileModal)`,
            placeHolder: `My${type.charAt(0).toUpperCase() + type.slice(1)}`,
            validateInput: (text) => {
                if (!text) {
                    return 'Class name is required';
                }
                if (!/^[A-Z][a-zA-Z0-9]*$/.test(text)) {
                    return 'Class name must start with uppercase letter and contain only letters and numbers';
                }
                if (text.length < 2) {
                    return 'Class name must be at least 2 characters long';
                }
                if (text.length > 100) {
                    return 'Class name must be less than 100 characters';
                }
                // Check if class name follows common conventions
                const typeCapitalized = type.charAt(0).toUpperCase() + type.slice(1);
                if (!text.endsWith(typeCapitalized) && !text.includes(typeCapitalized)) {
                    const shouldIncludeType = vscode.window.showWarningMessage(`Class name doesn't include '${typeCapitalized}'. Continue anyway?`, 'Yes', 'No');
                    // This is async, so we can't block here, but we'll show the warning
                }
                return null;
            }
        });
        if (!className) {
            return;
        }
        // Create file path and check for existence
        const fileName = `${className}.php`;
        const filePath = path.join(targetPath, fileName);
        if (fs.existsSync(filePath)) {
            const choice = await vscode.window.showWarningMessage(`File '${fileName}' already exists. Do you want to overwrite it?`, 'Overwrite', 'Cancel');
            if (choice !== 'Overwrite') {
                return;
            }
        }
        // Generate namespace from file path
        const namespace = generateNamespace(targetPath);
        // Get extension configuration
        const config = getExtensionConfig();
        // Generate file content
        const content = generateKompoContent(type, className, namespace, config);
        // Create file
        fs.writeFileSync(filePath, content);
        // Open the created file if configured to do so
        if (config.autoOpenFile !== false) { // Default to true
            const document = await vscode.workspace.openTextDocument(filePath);
            await vscode.window.showTextDocument(document);
        }
        vscode.window.showInformationMessage(`Kompo ${type} '${className}' created successfully at ${fileName}`);
    }
    catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        vscode.window.showErrorMessage(`Failed to create file: ${errorMessage}`);
        console.error('Kompo Extension Error:', error);
    }
}
function generateNamespace(filePath) {
    // Normalize path separators for cross-platform compatibility
    const normalizedPath = path.normalize(filePath).replace(/\\/g, '/');
    // Try multiple common patterns for Laravel/Kompo projects
    const patterns = [
        '/app/Kompo/',
        '/App/Kompo/',
        '/src/Kompo/',
        '/Kompo/'
    ];
    for (const pattern of patterns) {
        const index = normalizedPath.indexOf(pattern);
        if (index !== -1) {
            const relativePath = normalizedPath.substring(index + pattern.length - 1); // Keep the leading part
            const namespaceParts = relativePath.split('/').filter(part => part !== '');
            // Clean up the namespace parts
            const cleanParts = namespaceParts.map(part => {
                // Capitalize first letter and remove any invalid characters
                return part.charAt(0).toUpperCase() + part.slice(1).replace(/[^a-zA-Z0-9]/g, '');
            }).filter(part => part.length > 0);
            return cleanParts.join('\\');
        }
    }
    // Fallback: try to extract from workspace structure
    const config = getExtensionConfig();
    if (config.baseNamespace) {
        return config.baseNamespace;
    }
    // Final fallback
    return 'App\\Kompo';
}
function getExtensionConfig() {
    const config = vscode.workspace.getConfiguration('kompoTemplateGenerator');
    return {
        baseNamespace: config.get('baseNamespace'),
        customTemplates: config.get('customTemplates'),
        autoOpenFile: config.get('autoOpenFile', true)
    };
}
function generateKompoContent(type, className, namespace, config) {
    // Check for custom templates first
    if (config?.customTemplates?.[type]) {
        return replaceTemplateVariables(config.customTemplates[type], className, namespace);
    }
    const baseClasses = {
        modal: 'Modal',
        form: 'InfoCard',
        table: 'Table'
    };
    const baseClass = baseClasses[type];
    const commonImport = `use App\\Kompo\\Common\\${baseClass};`;
    const templates = {
        modal: `<?php

namespace ${namespace};

${commonImport}

class ${className} extends ${baseClass}
{
    protected $_Title = '';
    protected $_Icon = '';

    public function created()
    {
        // Initialize modal data
    }

    public function handle()
    {
        // Handle form submission

        return 'Success message';
    }

    public function body()
    {
        return [
            // Modal content goes here
        ];
    }
}
`,
        form: `<?php

namespace ${namespace};

${commonImport}

class ${className} extends ${baseClass}
{
    public function created()
    {
        // Initialize form
    }

    public function handle()
    {
        // Handle form submission

        return 'Form submitted successfully';
    }

    public function body()
    {
        return [
            // Form fields go here
        ];
    }
}
`,
        table: `<?php

namespace ${namespace};

use App\\Kompo\\Common\\Table;

class ${className} extends Table
{
    public function query()
    {
        // Return the base query for the table
        // return Model::query();
    }

    public function top()
    {
        return [
            // Top section (filters, buttons, etc.)
        ];
    }

    public function headers()
    {
        return [
            // Table headers
            _Th('ID'),
            _Th('Name'),
            _Th('Actions'),
        ];
    }

    public function render($item)
    {
        return [
            // Table row data
            _Td($item->id),
            _Td($item->name),
            _Td([
                // Actions
            ]),
        ];
    }
}
`
    };
    return templates[type];
}
function replaceTemplateVariables(template, className, namespace) {
    return template
        .replace(/\$\{className\}/g, className)
        .replace(/\$\{namespace\}/g, namespace)
        .replace(/\$\{date\}/g, new Date().toISOString().split('T')[0])
        .replace(/\$\{year\}/g, new Date().getFullYear().toString());
}
function deactivate() { }
exports.deactivate = deactivate;
//# sourceMappingURL=extension.js.map