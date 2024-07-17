export const fetchPages = async (): Promise<[]> => {
  const pageRes: {
    docs: []
  } = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/api/pages?depth=0&limit=100`).then(res =>
    res.json(),
  ) // eslint-disable-line function-paren-newline

  return pageRes?.docs ?? []
}
