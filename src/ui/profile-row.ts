export function profileRowFromAuth(input: {
  id: string;
  email: string | undefined;
  name: string | undefined;
}): { id: string; email: string; name: string } {
  const email =
    input.email && input.email.trim() !== ""
      ? input.email.trim()
      : `${input.id}@users.deshimock.local`;
  return {
    id: input.id,
    email,
    name: input.name ?? "",
  };
}
