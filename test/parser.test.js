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

test('keeps a quoted value and its substitution inside a Tcl set command', () => {
  const tree = tcl().language.parser.parse('set greeting "Hello, $name!"\nputs $greeting')
  const value = tree.topNode.getChild('SetExpression')?.getChild('SetValue')
  assert.ok(value?.getChild('QuotedString')?.getChild('Variable')?.getChild('VariableName'))
  tree.iterate({
    enter(node) {
      assert.ok(!node.type.isError, `Unexpected parse error at ${node.from}`)
    }
  })
})

test('does not treat the next command as the value of a Tcl set read', () => {
  for (const separator of ['\n', '\r\n', '; ']) {
    const source = `set greeting${separator}set next 42`
    const tree = tcl().language.parser.parse(source)
    const [read, write] = tree.topNode.getChildren('SetExpression')
    assert.equal(source.slice(read.from, read.to), 'set greeting')
    assert.equal(read.getChild('SetValue'), null)
    assert.equal(source.slice(write.from, write.to), 'set next 42')
    assert.ok(write.getChild('SetValue')?.getChild('Number'))
    tree.iterate({
      enter(node) {
        assert.ok(!node.type.isError, `Unexpected parse error at ${node.from}`)
      }
    })
  }
})

test('retains semicolons and newlines inside a quoted Tcl value', () => {
  const source = 'set greeting "Hello;\n$name!"\nputs $greeting'
  const tree = tcl().language.parser.parse(source)
  const quoted = tree.topNode.getChild('SetExpression')?.getChild('SetValue')
    ?.getChild('QuotedString')
  assert.ok(quoted?.getChild('Variable'))
  assert.equal(source.slice(quoted.from, quoted.to), '"Hello;\n$name!"')
  assert.ok(tree.topNode.getChild('KeywordCommand'))
  tree.iterate({
    enter(node) {
      assert.ok(!node.type.isError, `Unexpected parse error at ${node.from}`)
    }
  })
})
