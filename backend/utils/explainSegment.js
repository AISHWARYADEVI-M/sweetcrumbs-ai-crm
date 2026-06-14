/**
 * Generate human-readable reasons why a customer was included in a segment.
 */
function explainSegment(customer, filter) {
  const reasons = [];

  if (filter.preference && customer.preference === filter.preference) {
    reasons.push(`Preference: ${filter.preference}`);
  }

  if (filter.minSpend && customer.totalSpend >= filter.minSpend) {
    reasons.push(`Spend ₹${customer.totalSpend.toLocaleString()} ≥ ₹${filter.minSpend.toLocaleString()}`);
  }

  if (filter.minLoyaltyScore && customer.loyaltyScore >= filter.minLoyaltyScore) {
    reasons.push(`Loyalty score ${customer.loyaltyScore} ≥ ${filter.minLoyaltyScore}`);
  }

  if (filter.inactiveDays && customer.lastOrderDate) {
    const daysSince = Math.floor(
      (Date.now() - new Date(customer.lastOrderDate)) / (1000 * 60 * 60 * 24)
    );
    if (daysSince >= filter.inactiveDays) {
      reasons.push(`Inactive for ${daysSince} days`);
    }
  }

  return reasons;
}

module.exports = { explainSegment };
