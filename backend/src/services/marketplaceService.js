/**
 * Marketplace and Thermal Energy Transaction Module
 * Manages thermal offers, bids, tariffs, transport & storage fees, and billing ledgers.
 */

class MarketplaceService {
  constructor() {
    this.offers = [
      {
        id: "offer-001",
        producerId: "producer-001",
        producerName: "Industrial Steel Factory Waste Heat",
        availableHeatMWh: 5.0,
        temperatureC: 120,
        priceUSDPerMWh: 18.0,
        availableFrom: new Date().toISOString(),
        status: "ACTIVE"
      },
      {
        id: "offer-002",
        producerId: "producer-002",
        producerName: "Concentrated Solar Array",
        availableHeatMWh: 3.5,
        temperatureC: 95,
        priceUSDPerMWh: 14.0,
        availableFrom: new Date().toISOString(),
        status: "ACTIVE"
      }
    ];

    this.bids = [
      {
        id: "bid-001",
        consumerId: "consumer-001",
        consumerName: "District Heating Network Zone A",
        requiredHeatMWh: 4.0,
        requiredTempC: 80,
        maxPriceUSDPerMWh: 65.0,
        status: "MATCHED"
      },
      {
        id: "bid-002",
        consumerId: "consumer-002",
        consumerName: "Dairy Processing Facility",
        requiredHeatMWh: 2.5,
        requiredTempC: 90,
        maxPriceUSDPerMWh: 75.0,
        status: "MATCHED"
      }
    ];

    this.transactions = [];
  }

  getMarketplaceOverview() {
    return {
      spotThermalTariffUSDPerMWh: 22.50,
      networkTransportFeeUSDPerMWh: 2.50,
      batteryStorageFeeUSDPerMWh: 3.00,
      activeOffers: this.offers,
      activeBids: this.bids,
      recentTransactions: this.transactions
    };
  }

  createOffer(offerData) {
    const offer = {
      id: `offer-${Date.now()}`,
      status: "ACTIVE",
      ...offerData
    };
    this.offers.unshift(offer);
    return offer;
  }
}

module.exports = new MarketplaceService();
