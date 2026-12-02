import { redirect } from "next/navigation";

// Pricing is pulled from the live app until core functionality is fully
// validated and Stripe is wired back in (see Navbar/Footer/dashboard/account
// for the same change). Kept as a redirect rather than deleting the route
// outright so any stale bookmark/link lands somewhere useful instead of 404.
export default function PricingPage() {
  redirect("/dashboard");
}
