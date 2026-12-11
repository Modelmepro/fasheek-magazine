export type Block =
  | { kind: "p"; text: string }
  | { kind: "h"; text: string }
  | { kind: "quote"; text: string }

export type ColumnBlock = {
  id: string
  kind: "h" | "p"
  text: string
}
