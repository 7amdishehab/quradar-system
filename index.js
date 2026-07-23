const CarType = Object.freeze({
  PRIVATE: "PRIVATE",
  TRUCK: "TRUCK",
  BUS: "BUS",
});

class RadarObservation {
  constructor(plateNumber, date, carType, speed, seatbeltFastened) {
    this.plateNumber = plateNumber;
    this.date = date;
    this.carType = carType;
    this.speed = speed;
    this.seatbeltFastened = seatbeltFastened;
  }
}

class Violation {
  constructor(description, fee) {
    this.description = description;
    this.fee = fee;
  }
}

class TruckSpeedRule {
  static MAX_SPEED = 60;
  static FEE = 300;

  getName() {
    return "TruckSpeedLimit";
  }

  evaluate(obs) {
    if (obs.carType === CarType.TRUCK && obs.speed > TruckSpeedRule.MAX_SPEED) {
      return new Violation(
        `speed of ${obs.speed} exceeded max allowed ${TruckSpeedRule.MAX_SPEED}`,
        TruckSpeedRule.FEE,
      );
    }
    return null;
  }
}

class PrivateSpeedRule {
  static MAX_SPEED = 80;
  static FEE = 300;

  getName() {
    return "PrivateSpeedLimit";
  }

  evaluate(obs) {
    if (
      obs.carType === CarType.PRIVATE &&
      obs.speed > PrivateSpeedRule.MAX_SPEED
    ) {
      return new Violation(
        `speed of ${obs.speed} exceeded max allowed ${PrivateSpeedRule.MAX_SPEED}`,
        PrivateSpeedRule.FEE,
      );
    }
    return null;
  }
}

class BusSpeedRule {
  static MAX_SPEED = 70;
  static FEE = 250;

  getName() {
    return "BusSpeedLimit";
  }

  evaluate(obs) {
    if (obs.carType === CarType.BUS && obs.speed > BusSpeedRule.MAX_SPEED) {
      return new Violation(
        `speed of ${obs.speed} exceeded max allowed ${BusSpeedRule.MAX_SPEED}`,
        BusSpeedRule.FEE,
      );
    }
    return null;
  }
}

class SeatbeltRule {
  static FEE = 100;

  getName() {
    return "SeatbeltRule";
  }

  evaluate(obs) {
    if (!obs.seatbeltFastened) {
      return new Violation("Seatbelt not fastned", SeatbeltRule.FEE);
    }
    return null;
  }
}

class Fine {
  constructor(plateNumber, date, violations) {
    this.plateNumber = plateNumber;
    this.date = date;
    this.violations = violations;
    this.totalAmount = violations.reduce((sum, v) => sum + v.fee, 0);
  }

  print() {
    console.log("Traffic");
    console.log(`for car ${this.plateNumber}`);
    console.log(`Total amount: ${this.totalAmount} EGP`);
    console.log("Violations:");
    for (const v of this.violations) {
      console.log(`- ${v.description} : ${v.fee} EGP`);
    }
  }
}

class QuRadar {
  #rules = [];
  #fines = [];
  #violatedRulesCount = new Map();

  addRule(rule) {
    this.#rules.push(rule);
  }

  processObservation(observation) {
    const violations = [];

    for (const rule of this.#rules) {
      const v = rule.evaluate(observation);
      if (v) {
        violations.push(v);
        this.#violatedRulesCount.set(
          rule.getName(),
          (this.#violatedRulesCount.get(rule.getName()) || 0) + 1,
        );
      }
    }

    if (violations.length > 0) {
      const fine = new Fine(
        observation.plateNumber,
        observation.date,
        violations,
      );
      this.#fines.push(fine);
      fine.print();
      console.log();
    }
  }

  getAllPossibleFines() {
    const totals = new Map();
    for (const fine of this.#fines) {
      totals.set(
        fine.plateNumber,
        (totals.get(fine.plateNumber) || 0) + fine.totalAmount,
      );
    }
    return totals;
  }

  getAllViolatedRulesWithCount() {
    return this.#violatedRulesCount;
  }
}

function main() {
  const radar = new QuRadar();

  radar.addRule(new TruckSpeedRule());
  radar.addRule(new PrivateSpeedRule());
  radar.addRule(new BusSpeedRule());
  radar.addRule(new SeatbeltRule());

  const today = new Date().toISOString().split("T")[0];

  radar.processObservation(
    new RadarObservation("ABC1234", today, CarType.PRIVATE, 94, false),
  );
  radar.processObservation(
    new RadarObservation("XYZ9999", today, CarType.PRIVATE, 70, true),
  );
  radar.processObservation(
    new RadarObservation("TRK5555", today, CarType.TRUCK, 75, true),
  );
  radar.processObservation(
    new RadarObservation("BUS7777", today, CarType.BUS, 85, false),
  );

  console.log("---- getAllPossibleFines ----");
  for (const [plate, total] of radar.getAllPossibleFines()) {
    console.log(`${plate} -> ${total} EGP`);
  }

  console.log("\n---- getAllViolatedRulesWithCount ----");
  for (const [rule, count] of radar.getAllViolatedRulesWithCount()) {
    console.log(`${rule} -> ${count}`);
  }
}

main();
