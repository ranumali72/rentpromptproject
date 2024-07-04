export function fillTemplate(template: string, variables: any) {
  return template.replace(/\[([^\]]+)\]/g, (match, key) => {
    return key in variables ? variables[key] : match;
  });
}
