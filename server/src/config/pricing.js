// Hourly prices in INR (never accepted from the client)
const INSTANCE_PRICES = Object.freeze({
  small: 2,
  medium: 4,
  large: 8,
});

const INSTANCE_SIZES = Object.freeze(Object.keys(INSTANCE_PRICES));

module.exports = {
  INSTANCE_PRICES,
  INSTANCE_SIZES,
};
