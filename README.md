# CodeMirror Tcl Language Support

## Usage

```typescript
import { EditorState } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { tcl } from '@sourcebot/codemirror-lang-tcl';
import { basicSetup } from 'codemirror';

new EditorView({
  state: EditorState.create({
    doc: `proc greet {name} {
    puts "Hello, $name!"
}
greet "World"`,
    extensions: [basicSetup, tcl()],
  }),
  parent: document.querySelector('#editor'),
});
```

## Releasing to npm

In [GitHub Actions](https://github.com/sourcebot-dev/codemirror-lang-tcl/actions/workflows/release.yml),
select **Run workflow** on `main` and choose `patch`, `minor`, or `major`.
The workflow builds a tarball, installs it in a clean project, and checks the
Tcl parser before publishing that same tarball. It then pushes the version
bump and an annotated `vX.Y.Z` tag together.

Before the first release, configure a [trusted publisher](https://docs.npmjs.com/trusted-publishers/)
in the npm settings for `@sourcebot/codemirror-lang-tcl`. Choose GitHub Actions,
owner `sourcebot-dev`, repository `codemirror-lang-tcl`, and workflow filename
`release.yml`. Leave the environment blank.

If the push fails after npm accepts a release, reconcile the published version
in `package.json`, `package-lock.json`, and the Git tag before starting another release.
