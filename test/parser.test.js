import assert from 'node:assert/strict'
import test from 'node:test'
import { tcl } from '../dist/index.js'

test('parses a variable inside a Tcl command substitution', () => {
  const tree = tcl().language.parser.parse('puts [list $name]')
  const command = tree.topNode.getChild('CommandSub')
  assert.ok(command?.getChild('KeywordCommand'))
  assert.ok(command.getChild('Variable')?.getChild('VariableName'))
  tree.iterate({
    enter(node) {
      assert.ok(!node.type.isError, `Unexpected parse error at ${node.from}`)
    }
  })
})
