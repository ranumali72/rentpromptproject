export function constructTemplate(data: any): string {
  let result = `${data.textSettings.positivePrompt}
  ${data.textSettings.negativePrompt}
  ${data.textSettings.promptInstructions}
    `;
  return result;
}
export function fillTemplate(template: string, variables: any) {
  return template.replace(/\[([^\]]+)\]/g, (match, key) => {
    return key in variables ? variables[key] : match;
  });
}
