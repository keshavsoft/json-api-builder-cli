/**
 * Converts a folder segment into a camelCase JS identifier with a suffix.
 */
export function toLocalName(segment, suffix = "Routes") {
    const cleaned = segment
        .replace(/[^a-zA-Z0-9]+/g, " ")
        .trim()
        .split(/\s+/)
        .map((part, idx) =>
            idx === 0
                ? part.toLowerCase()
                : part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()
        )
        .join("");
    return cleaned ? `${cleaned}${suffix}` : `sub${suffix}`;
}
