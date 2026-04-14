export const PLAN_DETAILS = [
  {
    id: 'basic',
    name: 'Basic',
    price: 0,
    features: ['1 WordPress site', '5 rows/month', '5 AI calls/month'],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 99,
    features: ['3 WordPress sites', '20 rows/month', '20 AI calls/month'],
  },
  {
    id: 'advance',
    name: 'Advance',
    price: 199,
    features: ['Unlimited sites', 'Unlimited rows', 'Unlimited AI calls'],
  },
];

export const getPlanDetails = (planId) => PLAN_DETAILS.find(p => p.id === planId);

export const getPlanById = (planId) => {
  const plan = PLAN_DETAILS.find(p => p.id === planId);
  return plan || { id: planId, name: 'Unknown', price: 0 };
};