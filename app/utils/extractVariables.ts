export function extractVariablesInBrackets(inputString: string): string[] {
  const regex = /\[([^\]]+)\]/g
  let variables = []

  let match
  while ((match = regex.exec(inputString)) !== null) {
    variables.push(match[1])
  }
  return variables
}
