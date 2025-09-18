import {
  connect,
  defaultConfig,
  Network,
  initLogging,
  LogEntry,
  type Logger,
  SdkEvent,
  SendPaymentOptions,
  defaultStorage,
  SdkBuilder,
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
import JsLnurlRestClient from "./JsLnurlRestClient";
import JsStorage from "./JsStorage";

declare global {
  interface BigInt {
    toJSON(): Number;
  }
}
BigInt.prototype.toJSON = function () {
  return this.toString();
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
    onEvent = (event: SdkEvent) => {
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
    let listenerId: string | null = null;
    let bolt11Invoice = null;

    const asyncFn = async () => {
      try {
        // Connect using the config
        let config = defaultConfig(Network.Mainnet);
        config.apiKey = apiKey;
        addLine("defaultConfig", JSON.stringify(config));

        //await sleep(10000); // Sleep for 10 seconds

        const storage = await defaultStorage(
          `${RNFS.DocumentDirectoryPath}/data`
        );
        //const storage = new JsStorage();

        const builder = new SdkBuilder(config, mnemonic, storage);
        //const jsLnurlRestClient = new JsLnurlRestClient();
        //builder.withLnurlClient(jsLnurlRestClient);
        const sdk = await builder.build();

        /*const sdk = await connect({
          config,
          mnemonic,
          storageDir: `${RNFS.DocumentDirectoryPath}/data`,
        });*/
        addLine("connect");

        // Get wallet info
        let getInfoRes = await sdk.getInfo({});
        addLine("getInfo", JSON.stringify(getInfoRes));

        // Historical payments list
        let payments = await sdk.listPayments({ limit: 10, offset: 0 });
        addLine("listPayments", JSON.stringify(payments));

        // Register for events
        const eventHandler = new JsEventListener();
        listenerId = sdk.addEventListener(eventHandler);
        addLine("addEventListener", listenerId);

        /* Receive lightning payment */
        /*let receivePaymentRes = await sdk.receivePayment({
          paymentMethod: new ReceivePaymentMethod.Bolt11Invoice({
            description: "Test payment",
            amountSats: BigInt(1),
          }),
        });
        addLine("receivePayment", JSON.stringify(receivePaymentRes));
        // Wait for payer to pay.... once successfully paid an event of `paymentSucceeded` will be emitted.
        addLine("Bolt11 invoice", `${receivePaymentRes.paymentRequest}`);
*/
        /* Send lightning payment */
        // Set the `bolt11Invoice` to enable sending in the example app
        if (bolt11Invoice) {
          let prepareSendRes = await sdk.prepareSendPayment({
            paymentRequest: bolt11Invoice,
            amountSats: undefined,
          });
          addLine("prepareSendPayment", JSON.stringify(prepareSendRes));

          let sendPaymentRes = await sdk.sendPayment({
            prepareResponse: prepareSendRes,
            options: new SendPaymentOptions.Bolt11Invoice({ useSpark: false }),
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
