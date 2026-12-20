# Asset Management in Taon

Taon provides built-in asset management for standalone projects, allowing developers to easily reference, discover, and share static assets across applications and libraries.

Assets can include images, videos, audio files, JSON files, fonts, and other static resources.

Asset paths are resolved automatically at build time, making asset references portable across Taon projects.

> Asset management is supported only in **standalone Taon projects**, not directly in container projects.

## Asset Directory Structure

Taon uses two dedicated asset locations:

```text
src/
├── assets/
│   ├── images/
│   ├── videos/
│   ├── data/
│   └── shared/
│       ├── images/
│       └── icons/
```

| Directory | Purpose |
|---|---|
| `src/assets/` | Assets used within the current project. |
| `src/assets/shared/` | Assets that can be distributed and reused by other Taon projects. |

Shared assets are included in the published npm package alongside other generated package directories:

```text
my-package/
├── assets/
├── lib/
├── browser/
├── websql/
└── package.json
```

## Asset API Overview

Taon provides three functions for working with assets:

| Function | Description | Recursive |
|---|---|---|
| `Taon.asset()` | Resolves the URL of a single asset. | — |
| `Taon.assetsFrom()` | Returns an array of resolved asset URLs from a directory. | Yes |
| `Taon.assetsListFrom()` | Returns an array of asset filenames from a directory. | No |

These functions are processed by the Taon build-time parser and replaced with their corresponding values during compilation.

## Referencing a Single Asset

Use `Taon.asset()` to obtain the correct URL of an asset without manually constructing its final deployment path.

```ts
@Component({
  selector: 'app-logo',
  template: `<img [src]="logoUrl" />`,
})
export class LogoComponent {
  logoUrl = Taon.assets('/src/assets/images/logo.png');
}
```

During compilation, Taon replaces:

```ts
Taon.assets('src/assets/images/logo.png')
```

With a resolved asset URL, for example:

```ts
'assets-for/my-package/images/logo.png'
```

This allows developers to reference assets using their original source paths without depending on the final build directory structure.

## Sharing Assets Across Projects

Assets placed inside `src/assets/shared/` are distributed with the published npm package and can be reused by other Taon projects.

For example, move your logo to:

```text
src/assets/shared/images/logo.png
```

And update the component:

```ts
@Component({
  selector: 'app-logo',
  template: `<img [src]="logoUrl" />`,
})
export class LogoComponent {
  logoUrl = Taon.assets('/src/assets/shared/images/logo.png');
}
```

When another Taon project imports this component, it can simply use:

```html
<app-logo />
```

The referenced logo remains available without requiring the consuming project to manually copy or configure the asset.

This is particularly useful for:

- Reusable UI components
- Shared design systems
- Component libraries
- Default images and icons
- Framework modules with built-in resources
- Branding shared across multiple applications

## Discovering Assets in a Directory

Use `Taon.assetsFrom()` to retrieve an array of resolved asset URLs from a directory.

The directory is scanned recursively at build time, including its nested directories.

```ts
const images = Taon.assetsFrom('src/assets/images');
```

Example generated value:

```ts
const images = [
  'assets/assets-for/my-package/images/pic1.png',
  'assets/assets-for/my-package/images/pic2.png',
  'assets/assets-for/my-package/images/gallery/pic3.png',
];
```

This is useful when working with collections of assets without maintaining a manual list of filenames.

### Example: Image Gallery

```ts
export class GallerySliderComponent {
  images: GalleryImage[] = Taon.assetsFrom(
    'src/assets/gallery-kolonie',
  )
    .filter(f => !f.toLowerCase().endsWith('.mp4'))
    .map(src => ({
      src,
      width: 1200,
      height: 800,
    }));
}
```

New assets added to the directory will automatically be included the next time the project is built.

## Listing Asset Filenames

Use `Taon.assetsListFrom()` when you only need filenames instead of resolved asset URLs.

Unlike `Taon.assetsFrom()`, this function scans only the first level of the specified directory.

Given the following directory structure:

```text
src/assets/users/
├── user1.png
├── user2.png
└── archived/
    └── user3.png
```

The following code:

```ts
const filenames = Taon.assetsListFrom('src/assets/users');
```

Is replaced at build time with:

```ts
const filenames = [
  'user1.png',
  'user2.png',
];
```

Files inside nested directories are not included.

## Build-Time Asset Resolution

Taon asset functions are evaluated during compilation rather than performing filesystem operations at runtime.

Conceptually, the process works as follows:

```text
Source code
    ↓
Taon asset parser
    ↓
Asset path resolution / directory scanning
    ↓
Generated strings or arrays
    ↓
Compiled application
```

This approach provides several benefits:

- No runtime filesystem access is required.
- No manual asset manifest is needed.
- Asset references remain portable across Taon projects.
- Shared assets can be distributed through npm packages.
- Asset collections are automatically generated during compilation.

Use static string paths when calling asset functions so that the Taon parser can resolve them at build time.

## Best Practices

- To copy assets relative path use VSCode right click `Copy Relative Path` and remember to add / at the beginning like this `/src/assets/images/logo.png` (istead just `src/assets...`)
- Use `Taon.asset()` instead of hardcoding generated asset URLs.
- Keep application-specific assets inside `src/assets/`.
- Place assets required by reusable components and libraries inside `src/assets/shared/`.
- Use `Taon.assetsFrom()` for galleries, media collections, and recursively discovered resources.
- Use `Taon.assetsListFrom()` when only filenames are required.
- Rebuild the project after adding, removing, or renaming assets.

By handling asset resolution at build time, Taon makes static resources an integral part of reusable TypeScript applications and libraries.
