# Kompo Template Generator

A VSCode extension that automatically generates base templates for Kompo files, making it easier to create modals, forms, and tables with proper structure and common patterns.

## Features

- **Generate Kompo Modals**: Creates modal classes extending `App\Kompo\Common\Modal`
- **Generate Kompo Forms**: Creates form classes extending `App\Kompo\Common\InfoCard`
- **Generate Kompo Tables**: Creates table classes extending `App\Kompo\Common\Table`
- **Code Snippets**: Quick snippets for common Kompo patterns
- **Intelligent Namespacing**: Automatically generates proper namespaces based on file location

## Usage

### Commands

You can generate Kompo files in several ways:

1. **Command Palette**:
   - Press `Ctrl+Shift+P` (Windows/Linux) or `Cmd+Shift+P` (Mac)
   - Type "Kompo" and select:
     - `Kompo: Generate Kompo Modal`
     - `Kompo: Generate Kompo Form`
     - `Kompo: Generate Kompo Table`

2. **Right-click Context Menu**:
   - Right-click on any folder in the Explorer
   - Select one of the Kompo generation options

### Snippets

Type the following prefixes in PHP files and press Tab:

- `kompo-modal` - Generate a modal template
- `kompo-form` - Generate a form template
- `kompo-table` - Generate a table template

## Installation

### Option 1: Install from VSIX

1. Download the `.vsix` file
2. Open VSCode
3. Press `Ctrl+Shift+P` and type "Extensions: Install from VSIX"
4. Select the downloaded `.vsix` file

### Option 2: Development Installation

1. Clone or download this extension
2. Open the extension folder in VSCode
3. Press `F5` to launch a new Extension Development Host window
4. Test the extension in the new window

### Option 3: Package and Install

1. Install vsce: `npm install -g vsce`
2. In the extension directory: `vsce package`
3. Install the generated `.vsix` file

## Generated Templates

### Modal Template
```php
<?php

namespace App\Kompo\YourFolder;

use App\Kompo\Common\Modal;

class YourModal extends Modal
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
```

### Form Template
```php
<?php

namespace App\Kompo\YourFolder;

use App\Kompo\Common\InfoCard;

class YourForm extends InfoCard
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
```

### Table Template
```php
<?php

namespace App\Kompo\YourFolder;

use App\Kompo\Common\Table;

class YourTable extends Table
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
```

## Configuration

You can customize the extension behavior through VSCode settings:

```json
{
  "kompoTemplateGenerator.baseNamespace": "App\\Kompo",
  "kompoTemplateGenerator.autoOpenFile": true,
  "kompoTemplateGenerator.customTemplates": {
    "modal": "<?php\n\nnamespace ${namespace};\n\n// Your custom modal template here...",
    "form": "<?php\n\nnamespace ${namespace};\n\n// Your custom form template here...",
    "table": "<?php\n\nnamespace ${namespace};\n\n// Your custom table template here..."
  }
}
```

### Configuration Options

- **baseNamespace**: Default namespace when auto-detection fails
- **autoOpenFile**: Whether to automatically open generated files (default: true)
- **customTemplates**: Define your own templates for each type

### Template Variables

Custom templates support these variables:
- `${className}`: The class name entered by user
- `${namespace}`: The generated namespace
- `${date}`: Current date (YYYY-MM-DD format)
- `${year}`: Current year

## Requirements

- VSCode 1.74.0 or higher
- Working in a PHP project with Kompo framework

## Development

To contribute to this extension:

1. Clone the repository
2. Run `npm install` to install dependencies
3. Press `F5` to start debugging
4. Make your changes and test in the Extension Development Host

### Building

```bash
npm run compile
```

### Packaging

```bash
vsce package
```

## License

MIT License