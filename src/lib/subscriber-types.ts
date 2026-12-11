export type Plan = "month" | "year"

export type Subscriber = {
  name: string
  email: string
  since: string
  plan: Plan
  customerId: string
}
