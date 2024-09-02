export function fillTemplate(template: string, variables: any) {
  try {
    return template.replace(/\[([^\]]+)\]/g, (match, key) => {
      return key in variables ? variables[key] : match;
    });
  } catch (error) {
    console.log(`FillTemplate`, error);
    throw new Error(`Invalid variables, maybe using square brackets`);
  }
}
