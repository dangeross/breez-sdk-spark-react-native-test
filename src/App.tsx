import {
  defaultConfig,
  Network,
  initLogging,
  LogEntry,
  type Logger,
  SdkEvent,
  SendPaymentOptions,
  defaultStorage,
  SdkBuilder,
  Seed,
  ReceivePaymentMethod,
} from "@breeztech/breez-sdk-spark-react-native";
import { useState, useEffect } from "react";
import {
  Text,
  View,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView,
} from "react-native";
import RNFS from "react-native-fs";
// import JsLnurlRestClient from "./JsLnurlRestClient";
// import JsStorage from "./JsStorage";
import JsPaymentObserver from "./JsPaymentObserver";

declare global {
  interface BigInt {
    toJSON(): Number;
  }
}
BigInt.prototype.toJSON = function () {
  return Number(this);
};

const mnemonic =
  "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";
const apiKey = "<API_KEY>";

class ExampleLogger implements Logger {
  log(l: LogEntry): void {
    console.log(`[${l.level}]: ${l.line}`);
  }
}

const logger = new ExampleLogger();
initLogging(undefined, logger, undefined);

const DebugLine = ({ key, title, text }) => {
  return (
    <TouchableOpacity key={key} style={{ flex: 1 }}>
      <View style={{ margin: 5 }}>
        <Text style={{ fontWeight: "bold" }}>{title}</Text>
        {text && text.length > 0 ? <Text>{text}</Text> : <></>}
      </View>
    </TouchableOpacity>
  );
};

// Add an async sleep function
const sleep = (ms: number) => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

export default function App() {
  const [lines, setLines] = useState([]);

  class JsEventListener {
    onEvent = async (event: SdkEvent) => {
      addLine("event", JSON.stringify(event));
    };
  }

  const addLine = (title: string, text?: string) => {
    const r = Math.floor(Math.random() * 100);
    setLines((lines) => [
      { at: new Date().getTime() + r, title, text },
      ...lines,
    ]);
    console.log(`${title}${text && text.length > 0 ? ": " + text : ""}`);
  };

  useEffect(() => {
    let listenerId: string | undefined;
    // Set this to true to test receiving a payment
    const receivePayment = false;
    // Set this to a valid BOLT11 invoice string to test sending a payment
    const payBolt11Invoice = null;

    const asyncFn = async () => {
      try {
        const seed = new Seed.Mnemonic({ mnemonic, passphrase: undefined });

        // Connect using the config
        let config = defaultConfig(Network.Mainnet);
        config.apiKey = apiKey;
        addLine("defaultConfig", JSON.stringify(config));

        const storage = await defaultStorage(
          `${RNFS.DocumentDirectoryPath}/data`
        );
        // const storage = new JsStorage();

        const builder = new SdkBuilder(config, seed, storage);
        // await builder.withLnurlClient(new JsLnurlRestClient());
        await builder.withPaymentObserver(new JsPaymentObserver());
        const sdk = await builder.build();
        addLine("connect");

        // Get wallet info
        let getInfoRes = await sdk.getInfo({ ensureSynced: true });
        addLine("getInfo", JSON.stringify(getInfoRes));

        // Historical payments list
        let payments = await sdk.listPayments({
          typeFilter: undefined,
          statusFilter: undefined,
          assetFilter: undefined,
          limit: 10,
          offset: 0,
          fromTimestamp: undefined,
          toTimestamp: undefined,
          sortAscending: undefined,
        });
        addLine("listPayments", JSON.stringify(payments));

        // Register for events
        const eventHandler = new JsEventListener();
        listenerId = await sdk.addEventListener(eventHandler);
        addLine("addEventListener", listenerId);

        /* Receive lightning payment */
        if (receivePayment) {
          let receivePaymentRes = await sdk.receivePayment({
            paymentMethod: new ReceivePaymentMethod.Bolt11Invoice({
              description: "Test payment",
              amountSats: BigInt(20),
            }),
          });
          addLine("receivePayment", JSON.stringify(receivePaymentRes));
          // Wait for payer to pay.... once successfully paid an event of `paymentSucceeded` will be emitted.
          addLine("Bolt11 invoice", `${receivePaymentRes.paymentRequest}`);
        }

        /* Send lightning payment */
        // Set the `payBolt11Invoice` to enable sending in the example app
        if (payBolt11Invoice) {
          let prepareSendRes = await sdk.prepareSendPayment({
            paymentRequest: payBolt11Invoice,
            amount: BigInt(10),
            tokenIdentifier: undefined,
          });
          addLine("prepareSendPayment", JSON.stringify(prepareSendRes));

          let sendPaymentRes = await sdk.sendPayment({
            prepareResponse: prepareSendRes,
            options: new SendPaymentOptions.Bolt11Invoice({
              preferSpark: false,
              completionTimeoutSecs: undefined,
            }),
          });
          addLine("sendPayment", JSON.stringify(sendPaymentRes));
          // Once successfully paid an event of `paymentSucceeded` will be emitted.
          addLine("Payment", JSON.stringify(sendPaymentRes.payment));
        }
      } catch (e) {
        addLine("error", e.toString());
        console.log(`Error: ${JSON.stringify(e)}`);
        await sleep(10000); // Sleep for 10 seconds
      }
    };

    asyncFn();

    return () => {};
  }, []);

  return (
    <SafeAreaView>
      <StatusBar />
      <ScrollView style={{ padding: 5 }}>
        {lines.map((line) => (
          <DebugLine key={line.at} title={line.title} text={line.text} />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
