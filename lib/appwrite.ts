import { Account, Client, Databases } from "react-native-appwrite";

export const client = new Client()
    .setEndpoint('https://fra.cloud.appwrite.io/v1')
    .setProject('68d1543f000be48b0c2c');

export const account = new Account(client);
export const databases = new Databases(client);

export interface RealtimeResponse{
    events: string[]
    payload: any
}

