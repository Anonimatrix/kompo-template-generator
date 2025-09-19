# Changelog

All notable changes to the Kompo Template Generator extension will be documented in this file.

## [1.1.0] - 2025-09-19

### Added
- File existence checking with user confirmation before overwriting
- Enhanced error handling and logging
- Cross-platform path handling improvements
- Configuration support for customization
- Custom template support with variable replacement
- Enhanced class name validation with length limits
- Warning for class names not following conventions
- Configuration options in VSCode settings
- Template variables support (${className}, ${namespace}, ${date}, ${year})
- Better namespace detection for multiple project structures

### Changed
- Improved namespace generation algorithm
- Enhanced user input validation
- Better error messages and user feedback
- More robust file path handling

### Fixed
- Windows path separator issues in namespace generation
- Double backslash issues in generated namespaces
- Silent file overwriting without user consent

## [1.0.0] - Initial Release

### Added
- Basic Kompo Modal, Form, and Table template generation
- Command palette integration
- Context menu support
- PHP snippets for quick generation
- Basic namespace generation