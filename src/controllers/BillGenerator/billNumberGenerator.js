import BillCounter from "../../models/BillNumber.js";

function incrementPrefix(prefix) {
  const chars = prefix.split("");
  let carry = 1;
  for (let i = chars.length - 1; i >= 0; i--) {
    if (carry === 0) break;
    let code = chars[i].charCodeAt(0) + carry;
    if (code > 90) {
      code = 65;
      carry = 1;
    } else {
      carry = 0;
    }
    chars[i] = String.fromCharCode(code);
  }
  return chars.join("");
}

async function getNextBillNumber(type = "customer") {
  const billId = `${type}-bill`;
  const session = await BillCounter.startSession();
  session.startTransaction();

  try {
    const existing = await BillCounter.findById(billId).session(session);

    let prefix = "AA";
    let number = 1;

    if (existing) {
      prefix = existing.prefix;
      number = existing.number + 1;

      if (number > 9999) {
        number = 1;
        prefix = incrementPrefix(prefix);
      }

      if (prefix > "ZZ") {
        prefix = "AA";
        number = 1;
      }
    }

    const updated = await BillCounter.findByIdAndUpdate(
      billId,
      { prefix, number },
      { new: true, upsert: true, session }
    );

    await session.commitTransaction();
    session.endSession();

    // return `${updated.prefix}${String(updated.number).padStart(4, "0")}`;
    return `${type[0].toUpperCase()}${updated.prefix}${String(updated.number).padStart(4, "0")}`;
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
}

async function getNextBillNumberWithRetry(type = "customer",retries = 5) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const billNo = await getNextBillNumber(type);
      return billNo;
    } catch (err) {
      if (err.hasErrorLabel && err.hasErrorLabel("TransientTransactionError")) {
        await new Promise((res) => setTimeout(res, 100 * attempt));
        continue;
      } else {
        throw err;
      }
    }
  }
  throw new Error("Failed to generate bill number after multiple retries");
}

export { getNextBillNumberWithRetry };
