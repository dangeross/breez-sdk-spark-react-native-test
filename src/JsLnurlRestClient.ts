import { RestClient, RestResponse } from "@breeztech/breez-sdk-spark-react-native";

class JsLnurlRestClient implements RestClient {
    getRequest = async (
        url: string,
        headers: Map<string, string> | undefined
    ): Promise<RestResponse> => {
        console.log(`GET ${url}`);
        const response = await fetch(url, {
            method: "GET",
            headers: headers ? Object.fromEntries(headers) : undefined,
        });
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const text = await response.text();
        console.log(`Response: ${text}`);
        return { status: response.status, body: text };
    };
    postRequest = async (
        url: string,
        headers: Map<string, string> | undefined,
        body: string
    ): Promise<RestResponse> => {
        console.log(`POST ${url} - body: ${body}`);
        const response = await fetch(url, {
            method: "POST",
            headers: headers ? Object.fromEntries(headers) : undefined,
            body: body,
        });
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const text = await response.text();
        console.log(`Response: ${text}`);
        return { status: response.status, body: text };
    };
    deleteRequest = async (
        url: string,
        headers: Map<string, string> | undefined
    ): Promise<RestResponse> => {
        console.log(`DELETE ${url}`);
        const response = await fetch(url, {
            method: "DELETE",
            headers: headers ? Object.fromEntries(headers) : undefined,
        });
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const text = await response.text();
        console.log(`Response: ${text}`);
        return { status: response.status, body: text };
    };
}

export default JsLnurlRestClient;

