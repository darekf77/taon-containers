import { AST_NODE_TYPES, ESLintUtils } from '@typescript-eslint/utils';
import type { TSESTree } from '@typescript-eslint/utils';

const browserSuffix =
  /(?:Component|Service|Directive|Routes?|Guards?|Container|Pipe|Module|Actions?|Effects?|Selectors?|Store|Reducers?|Browser|Registry)$/;

const isomorphicSuffix =
  /(?:Controller|AbstractContext|ActiveContext|Repository|Provider|Subscriber|Entity|Middleware)$/;

const browserFile =
  /[.-](?:component|service|directive|routes?|guards?|container|pipe|module|actions?|effects?|selectors?|store|reducers?|browser|registry)\.ts$/i;

const backendFile = /[.-]backend\.ts$/i;

const browserMarker = /^\s*\/\/\s*@browser\s*$/;
const backendMarker = /^\s*\/\/\s*@backend\s*$/;

type ImportPlatform = 'browser' | 'isomorphic' | 'unknown';

type FilePlatform = 'browser' | 'backend' | 'isomorphic';

type PlatformMarker = '' | ' // @browser' | ' // @backend';

function getFilePlatform(filename: string): FilePlatform {
  if (browserFile.test(filename)) {
    return 'browser';
  }

  if (backendFile.test(filename)) {
    return 'backend';
  }

  return 'isomorphic';
}

function getImportPlatform(specifier: TSESTree.ImportClause): ImportPlatform {
  if (
    specifier.type !== AST_NODE_TYPES.ImportSpecifier ||
    specifier.importKind === 'type'
  ) {
    return 'unknown';
  }

  const { imported } = specifier;

  const name =
    imported.type === AST_NODE_TYPES.Identifier
      ? imported.name
      : imported.value;

  if (isomorphicSuffix.test(name)) {
    return 'isomorphic';
  }

  if (browserSuffix.test(name)) {
    return 'browser';
  }

  return 'unknown';
}

const rule = ESLintUtils.RuleCreator.withoutDocs({
  meta: {
    type: 'problem',
    fixable: 'code',
    schema: [],
    messages: {
      tagBrowserImports:
        'Move browser-only imports into a separate declaration ending with // @browser.',

      separateIsomorphicImports:
        'Move isomorphic imports outside the // @browser declaration.',

      extractBrowserFromBackend:
        'Move browser-only imports outside the // @backend declaration.',

      redundantBrowserMarker:
        'The // @browser marker is redundant in a browser-only file.',

      redundantBackendMarker:
        'The // @backend marker is redundant in a backend-only file.',
    },
  },

  defaultOptions: [],

  create(context) {
    const sourceCode = context.sourceCode;

    const filePlatform = getFilePlatform(context.filename);

    const newline = sourceCode.text.includes('\r\n') ? '\r\n' : '\n';

    const formatSpecifiers = (specifiers: TSESTree.ImportClause[]): string => {
      const bindings: string[] = [];
      const named: string[] = [];

      for (const specifier of specifiers) {
        const text = sourceCode.getText(specifier);

        if (specifier.type === AST_NODE_TYPES.ImportSpecifier) {
          named.push(text);
        } else {
          bindings.push(text);
        }
      }

      if (named.length) {
        bindings.push(`{ ${named.join(', ')} }`);
      }

      return bindings.join(', ');
    };

    return {
      ImportDeclaration(node) {
        const trailingText = sourceCode.lines[node.loc.end.line - 1].slice(
          node.loc.end.column,
        );

        const hasBrowserMarker = browserMarker.test(trailingText);

        const hasBackendMarker = backendMarker.test(trailingText);

        const hasPlatformMarker = hasBrowserMarker || hasBackendMarker;

        const markerRange: [number, number] = [
          node.range[1],
          node.range[1] + trailingText.length,
        ];

        //#region browser-only files

        if (filePlatform === 'browser') {
          if (hasBrowserMarker) {
            context.report({
              node,
              messageId: 'redundantBrowserMarker',

              fix(fixer) {
                return fixer.removeRange(markerRange);
              },
            });
          }

          // No import classification or separation.
          return;
        }

        //#endregion

        //#region backend-only files

        if (filePlatform === 'backend') {
          if (hasBackendMarker) {
            context.report({
              node,
              messageId: 'redundantBackendMarker',

              fix(fixer) {
                return fixer.removeRange(markerRange);
              },
            });
          }

          // No import classification or separation.
          return;
        }

        //#endregion

        //#region isomorphic files

        // Ignore type-only and side-effect imports
        // during normal platform classification.
        if (node.importKind === 'type' || !node.specifiers.length) {
          return;
        }

        const browserSpecifiers: TSESTree.ImportClause[] = [];
        const remainingSpecifiers: TSESTree.ImportClause[] = [];

        for (const specifier of node.specifiers) {
          const platform = getImportPlatform(specifier);

          if (hasBrowserMarker) {
            // Extract only recognized isomorphic artifacts.
            // Unknown imports remain browser-only.
            if (platform === 'isomorphic') {
              remainingSpecifiers.push(specifier);
            } else {
              browserSpecifiers.push(specifier);
            }
          } else {
            // Extract recognized browser artifacts from
            // shared and backend declarations.
            if (platform === 'browser') {
              browserSpecifiers.push(specifier);
            } else {
              remainingSpecifiers.push(specifier);
            }
          }
        }

        // Correct browser declaration.
        if (hasBrowserMarker && !remainingSpecifiers.length) {
          return;
        }

        // Correct shared or backend declaration.
        if (!hasBrowserMarker && !browserSpecifiers.length) {
          return;
        }

        const messageId = hasBrowserMarker
          ? 'separateIsomorphicImports'
          : hasBackendMarker
            ? 'extractBrowserFromBackend'
            : 'tagBrowserImports';

        context.report({
          node,
          messageId,

          fix(fixer) {
            // Preserve unrelated comments.
            if (
              (trailingText.trim() && !hasPlatformMarker) ||
              sourceCode.getCommentsInside(node).length
            ) {
              return null;
            }

            const replacementRange: [number, number] = [
              node.range[0],
              node.range[1] + (hasPlatformMarker ? trailingText.length : 0),
            ];

            // All imports are isomorphic.
            // Remove the incorrect browser marker.
            if (!browserSpecifiers.length) {
              return fixer.replaceTextRange(
                replacementRange,
                sourceCode.getText(node),
              );
            }

            // All imports are browser-only.
            // Add or replace the platform marker.
            if (!remainingSpecifiers.length) {
              return fixer.replaceTextRange(
                replacementRange,
                `${sourceCode.getText(node)} // @browser`,
              );
            }

            // Mixed imports.
            const fromToken = sourceCode.getTokenBefore(node.source);

            if (!fromToken || fromToken.value !== 'from') {
              return null;
            }

            const fromClause = sourceCode.text.slice(
              fromToken.range[0],
              node.range[1],
            );

            const indent =
              sourceCode.lines[node.loc.start.line - 1].match(/^\s*/)?.[0] ??
              '';

            const remainingMarker: PlatformMarker = hasBackendMarker
              ? ' // @backend'
              : '';

            const declarations = [
              `import ${formatSpecifiers(remainingSpecifiers)} ${fromClause}${remainingMarker}`,
              `import ${formatSpecifiers(browserSpecifiers)} ${fromClause} // @browser`,
            ];

            return fixer.replaceTextRange(
              replacementRange,
              declarations.join(`${newline}${indent}`),
            );
          },
        });

        //#endregion
      },
    };
  },
});

export default rule;
