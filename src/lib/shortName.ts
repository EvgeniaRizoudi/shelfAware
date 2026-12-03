const MAX_LENGTH = 20;

export function shortName(fullName: string | null | undefined): string {
    const [first = "", ...rest] = (fullName ?? "").trim().split(/\s+/);
    const initials = rest.map((part) => `${part[0].toUpperCase()}.`).join("");
    const name = initials ? `${first} ${initials}` : first;
    return name.length > MAX_LENGTH ? `${name.slice(0, MAX_LENGTH - 3)}…` : name;
}
