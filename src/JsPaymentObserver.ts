import {
  PaymentObserver,
  ProvisionalPayment,
} from "@breeztech/breez-sdk-spark-react-native";

class JsPaymentObserver implements PaymentObserver {
  async beforeSend(payments: ProvisionalPayment[]): Promise<void> {
    for (const payment of payments) {
      console.log(`Before send of payment: ${payment.paymentId}`);
    }
  }
}

export default JsPaymentObserver;
