<p align="center">
  <img alt="Hey Bible" src="assets/og-image.png" width="1200" />
</p>

# Hey Bible App API Clients

A collection of auto-generated API clients for the Hey Bible App API in multiple programming languages. These clients provide easy access to Bible translations, verses, favorites, notes, images, chats, and tags through type-safe interfaces.

## 📜 The API spec

[`openapi.yaml`](openapi.yaml) in this repository is the canonical OpenAPI specification for the Hey Bible API. The generated clients and the API reference at [docs.heybible.app/api](https://docs.heybible.app/api) come from it, and the MCP server and the CLI get the API through `@hey-bible/client`. When the API changes, change this file first; any other copy of the spec should be kept in sync with it, not edited on its own.

## 🌍 Available Clients

| Language   | Directory      | Status | Package Name         |
|------------|----------------|--------|---------------------|
| TypeScript | `typescript/`  | ✅ Ready | `@hey-bible/client`  |

## 🚀 Quick Start

Each client has its own documentation with installation and usage instructions. See the README in each language's directory for specific setup instructions.

## 📁 Project Structure

```
hey-bible-client/
├── openapi.yaml                 # OpenAPI specification (canonical)
├── typescript/                 # TypeScript client
│   ├── src/                    # Generated source code
│   ├── dist/                   # Built JavaScript files
│   └── README.md               # TypeScript-specific docs
└── README.md                   # This file
```

## 🛠️ Generating New Clients

### Prerequisites

You'll need the OpenAPI Generator CLI:

```bash
# Install globally
npm install -g @openapitools/openapi-generator-cli

# Or use with npx (recommended)
npx @openapitools/openapi-generator-cli version
```

### Generate a Client

Use the following commands to generate clients for different languages:

#### TypeScript (Fetch-based)
```bash
npm run gen:ts
```

Or manually:
```bash
npx @openapitools/openapi-generator-cli generate \
  -i openapi.yaml \
  -g typescript-fetch \
  -o ./typescript \
  --additional-properties=typescriptThreePlus=true,withInterfaces=true,npmName=@hey-bible/client
```

#### Python
```bash
npx @openapitools/openapi-generator-cli generate \
  -i openapi.yaml \
  -g python \
  -o ./python \
  --additional-properties=packageName=hey_bible_client,projectName=hey-bible-client-python
```

#### Java
```bash
npx @openapitools/openapi-generator-cli generate \
  -i openapi.yaml \
  -g java \
  -o ./java \
  --additional-properties=groupId=com.heybible,artifactId=hey-bible-client,apiPackage=com.heybible.client.api,modelPackage=com.heybible.client.model
```

#### Go
```bash
npx @openapitools/openapi-generator-cli generate \
  -i openapi.yaml \
  -g go \
  -o ./go \
  --additional-properties=packageName=heybibleclient,moduleName=github.com/heybible/hey-bible-go-client
```

### Available Generators

To see all available generators:

```bash
npx @openapitools/openapi-generator-cli list
```

Popular options include:
- `typescript-fetch` - TypeScript with Fetch API
- `python` - Python client
- `java` - Java client
- `go` - Go client
- `csharp` - C# client
- `php` - PHP client
- `ruby` - Ruby client
- `rust` - Rust client

## 📦 Installing Generated Clients

See the README in each language's directory for specific installation instructions.

## 📖 API Documentation

The clients provide access to the following endpoints:

### 📖 Bibles
- Get available Bible translations (ESV, KJV, etc.)

### 📚 Books
- Get the list of Bible books with 3-letter codes and chapter counts

### 🔍 Search
- Search for verses by book, chapter, and verse range
- Passages can cross chapters, e.g. Genesis 8:20–9:17: pass `start_chapter` and `end_chapter` (at most five chapters). `chapter` still works but is deprecated in favour of `start_chapter`
- The response gives `start_chapter` and `end_chapter`, so a typed client can tell where a cross-chapter passage ends, plus a `fums_token` for licensed translations
- Saves results to the user's account
- Supports specifying a Bible translation (defaults to CSB)

### 📜 Saved verses
- Get the verses saved to the account, most recently updated first, with pagination (`GET /verses`)
- Get one saved verse by ID, with its notes and images

### ⭐ Favorites
- Get favorited verses with pagination
- Filter by tag name
- Includes associated notes, images, conversations, and tags

### 📝 Notes
- Get all notes with pagination
- Get a specific note by ID

### 🖼️ Images
- Get all images with pagination
- Get a specific image by ID (with signed URL)
- Generate a new verse image (`POST /images`). This spends the account's credits. It returns 400 for bad input and 402 when the account does not have enough credits.

### 💬 Chats
- Get chat conversations with pagination
- Get a specific chat by ID with full message history
- Includes verse context

### 🏷️ Tags
- Get all user-defined tags (for filtering favorites)

### 💳 Credits
- Get the account's credit balance and what an image costs with each model (`GET /credits`)
- Check it before `POST /images`, which answers 402 when the balance is too low

For detailed API documentation, see the [OpenAPI specification](openapi.yaml) or visit [docs.heybible.app/api](https://docs.heybible.app/api).

## 🔑 Authentication

All clients require an API key for authentication. Get your API key from the Hey Bible App dashboard.

## 🌟 Features

- **🔒 Type-safe** - Full type safety in supported languages
- **🌐 Modern** - Uses contemporary HTTP clients (Fetch, requests, etc.)
- **📦 Lightweight** - Minimal dependencies
- **🚀 Fast** - Optimized for performance
- **📖 Well-documented** - Comprehensive documentation for each client
- **🔧 Flexible** - Works across different environments

## 🛠️ Development

### Updating the API

1. Update `openapi.yaml` with your changes
2. Regenerate clients for all languages:
   ```bash
   # TypeScript
   npm run gen:ts
   npm run build
   ```
3. Test the changes:
   ```bash
   npm test
   ```
   The tests build the client and call it with a fake `fetch`, so they never reach the real API.
4. Release (see below)

### Releasing to npm

The TypeScript client is automatically published to npm when you push a version tag. The version number is extracted from the tag.

```bash
# 1. Regenerate the client
npm run gen:ts

# 2. Build to verify everything compiles
npm run build

# 3. Commit the generated files
git add typescript/
git commit -m "Regenerate client for v1.0.0"

# 4. Tag and push
git tag v1.0.0
git push origin main --tags
```

The GitHub Actions workflow will:
- Create a GitHub release with the OpenAPI spec
- Publish `@hey-bible/client@1.0.5` to npm

**Note:** You need an `NPM_TOKEN` secret configured in the repository settings.

### Adding a New Language

1. Generate the client using the OpenAPI Generator
2. Add language-specific configuration
3. Create a README for the language
4. Add installation and usage instructions
5. Update this main README

## 📋 Examples

See language-specific examples in each client's README:
- [TypeScript Examples](typescript/README.md#usage-examples)
- Python Examples (coming soon)
- Java Examples (coming soon)

## 🤝 Contributing

1. Fork the repository
2. Make your changes to the OpenAPI specification
3. Regenerate the affected clients
4. Test your changes
5. Submit a pull request

## 📞 Support

- **API Issues**: Contact the Hey Bible App team
- **Client Issues**: Open an issue in this repository
- **Documentation**: Check language-specific READMEs in each directory

---

Generated with ❤️ using [OpenAPI Generator](https://openapi-generator.tech/) 