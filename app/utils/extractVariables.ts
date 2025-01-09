export function extractVariablesInBrackets(inputString: string): string[] {
  const regex = /\$\{([^}]+)\}/g; // Regex to match ${variable}
  const variables: string[] = [];

  let match
  while ((match = regex.exec(inputString)) !== null) {
    variables.push(match[1])
  }
  return variables
}
