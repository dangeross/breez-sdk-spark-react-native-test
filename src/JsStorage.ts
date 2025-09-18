import {
  DepositInfo,
  Payment,
  PaymentDetails,
  PaymentMetadata,
  Storage,
  UpdateDepositPayload,
} from "@breeztech/breez-sdk-spark-react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

class JsStorage implements Storage {
  async deleteCachedItem(key: string): Promise<void> {
    console.log("deleteCachedItem", { key });
    try {
      await AsyncStorage.removeItem(`cache:${key}`);
    } catch (error) {
      console.error(`Error deleting cached item ${key}:`, error);
      throw error;
    }
  }

  async getCachedItem(key: string): Promise<string | undefined> {
    console.log("getCachedItem", { key });
    try {
      const value = await AsyncStorage.getItem(`cache:${key}`);
      return value || undefined;
    } catch (error) {
      console.error(`Error getting cached item ${key}:`, error);
      throw error;
    }
  }

  async setCachedItem(key: string, value: string): Promise<void> {
    console.log("setCachedItem", { key, value });
    try {
      await AsyncStorage.setItem(`cache:${key}`, value);
    } catch (error) {
      console.error(`Error setting cached item ${key}:`, error);
      throw error;
    }
  }

  async listPayments(
    offset: number | undefined,
    limit: number | undefined
  ): Promise<Array<Payment>> {
    console.log("listPayments", { offset, limit });
    try {
      const paymentsString = await AsyncStorage.getItem("payments");
      const payments: Payment[] = paymentsString
        ? JSON.parse(paymentsString)
        : [];

      if (offset !== undefined && limit !== undefined) {
        return payments.slice(offset, offset + limit);
      } else if (offset !== undefined) {
        return payments.slice(offset);
      } else if (limit !== undefined) {
        return payments.slice(0, limit);
      }

      return payments;
    } catch (error) {
      console.error("Error listing payments:", error);
      throw error;
    }
  }

  async insertPayment(payment: Payment): Promise<void> {
    console.log("insertPayment", { payment });
    try {
      const paymentsString = await AsyncStorage.getItem("payments");
      const payments: Payment[] = paymentsString
        ? JSON.parse(paymentsString)
        : [];
      payments.push(payment);
      await AsyncStorage.setItem("payments", JSON.stringify(payments));
    } catch (error) {
      console.error("Error inserting payment:", error);
      throw error;
    }
  }

  async setPaymentMetadata(
    paymentId: string,
    metadata: PaymentMetadata
  ): Promise<void> {
    console.log("setPaymentMetadata", { paymentId, metadata });
    try {
      const paymentsString = await AsyncStorage.getItem("payments");
      const payments: Payment[] = paymentsString
        ? JSON.parse(paymentsString)
        : [];

      const paymentIndex = payments.findIndex((p) => p.id === paymentId);
      if (paymentIndex >= 0) {
        if (
          payments[paymentIndex].details instanceof PaymentDetails.Lightning
        ) {
          payments[paymentIndex].details = new PaymentDetails.Lightning({
            ...payments[paymentIndex].details.inner,
            lnurlPayInfo: metadata.lnurlPayInfo,
          });
          await AsyncStorage.setItem("payments", JSON.stringify(payments));
        }
      } else {
        throw new Error(`Payment with ID ${paymentId} not found`);
      }
    } catch (error) {
      console.error(`Error setting payment metadata for ${paymentId}:`, error);
      throw error;
    }
  }

  async getPaymentById(id: string): Promise<Payment> {
    console.log("getPaymentById", { id });
    try {
      const paymentsString = await AsyncStorage.getItem("payments");
      const payments: Payment[] = paymentsString
        ? JSON.parse(paymentsString)
        : [];

      const payment = payments.find((p) => p.id === id);
      if (!payment) {
        throw new Error(`Payment with ID ${id} not found`);
      }

      return payment;
    } catch (error) {
      console.error(`Error getting payment by ID ${id}:`, error);
      throw error;
    }
  }

  async addDeposit(
    txid: string,
    vout: number,
    amountSats: bigint
  ): Promise<void> {
    console.log("addDeposit", { txid, vout, amountSats });
    try {
      const depositsString = await AsyncStorage.getItem("deposits");
      const deposits: DepositInfo[] = depositsString
        ? JSON.parse(depositsString)
        : [];

      deposits.push({
        txid,
        vout,
        amountSats,
        refundTx: undefined,
        refundTxId: undefined,
        claimError: undefined,
      });

      await AsyncStorage.setItem("deposits", JSON.stringify(deposits));
    } catch (error) {
      console.error("Error adding deposit:", error);
      throw error;
    }
  }

  async deleteDeposit(txid: string, vout: number): Promise<void> {
    console.log("deleteDeposit", { txid, vout });
    try {
      const depositsString = await AsyncStorage.getItem("deposits");
      const deposits: DepositInfo[] = depositsString
        ? JSON.parse(depositsString)
        : [];

      const updatedDeposits = deposits.filter(
        (d) => !(d.txid === txid && d.vout === vout)
      );
      await AsyncStorage.setItem("deposits", JSON.stringify(updatedDeposits));
    } catch (error) {
      console.error(`Error deleting deposit ${txid}:${vout}:`, error);
      throw error;
    }
  }

  async listDeposits(): Promise<Array<DepositInfo>> {
    console.log("listDeposits");
    try {
      const depositsString = await AsyncStorage.getItem("deposits");
      return depositsString ? JSON.parse(depositsString) : [];
    } catch (error) {
      console.error("Error listing deposits:", error);
      throw error;
    }
  }

  async updateDeposit(
    txid: string,
    vout: number,
    payload: UpdateDepositPayload
  ): Promise<void> {
    console.log("updateDeposit", { txid, vout, payload });
    try {
      const depositsString = await AsyncStorage.getItem("deposits");
      const deposits: DepositInfo[] = depositsString
        ? JSON.parse(depositsString)
        : [];

      const depositIndex = deposits.findIndex(
        (d) => d.txid === txid && d.vout === vout
      );
      if (depositIndex >= 0) {
        deposits[depositIndex] = { ...deposits[depositIndex], ...payload };
        await AsyncStorage.setItem("deposits", JSON.stringify(deposits));
      } else {
        throw new Error(`Deposit with TXID ${txid} and vout ${vout} not found`);
      }
    } catch (error) {
      console.error(`Error updating deposit ${txid}:${vout}:`, error);
      throw error;
    }
  }
}

export default JsStorage;
