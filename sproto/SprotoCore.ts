import { SprotoStream } from "./SprotoStream";
import { SprotoTypeSerialize } from "./SprotoTypeSerialize";
import { S_Pkg, _decode_Spackage } from "./S_Pkg";
import { SprotoPack } from "./SprotoPack";
import { SprotoTypeDeserialize } from "./SprotoTypeDeserialize";
import { ByteArray } from "../egret/ByteArray";
import { SprotoReceiver } from "./SprotoReceiver";
import { SprotoSender } from "./SprotoSender";

export var ALL_DICT = {}

export class SprotoCore {

    private static m_ParserPack: SprotoPack;
    private static m_Pkg: S_Pkg;

    public static mSerialize: SprotoTypeSerialize[] = []
    public static mDeserialize: SprotoTypeDeserialize[] = []

    public static GetSerialize(st: SprotoStream, max: number): SprotoTypeSerialize {
        let ser = SprotoCore.mSerialize.pop()
        if (ser == null) {
            ser = new SprotoTypeSerialize
        }
        ser.Open(st, max)
        return ser
    }

    public static CloseSerialize(ser: SprotoTypeSerialize) {
        let n = ser.Close()
        SprotoCore.mSerialize.push(ser)
        return n
    }

    public static CloseDeserialize(ser: SprotoTypeDeserialize): void {
        ser.Clear()
        SprotoCore.mDeserialize.push(ser)
    }

    public static Init(): void {
        SprotoCore.m_ParserPack = new SprotoPack();
        SprotoCore.m_Pkg = new S_Pkg();
    }

    public static Dispatch(byteArray: Uint8Array): ByteArray {
        let pack2 = SprotoCore.m_ParserPack;
        let data = pack2.Unpack(byteArray);

        let sp = SprotoCore.GetDeserialize(data, 0, data.length)

        let packet = SprotoCore.m_Pkg;
        packet.type = undefined
        packet.session = undefined
        _decode_Spackage(sp, packet)
        let offset = sp.Size()

        if (packet.type) {
            let rpcRsp = SprotoReceiver.HandlerType(packet.type, packet.session, data, offset);
            if (rpcRsp != null) {
                return SprotoSender.SendData(rpcRsp, packet.session, packet.type);
            }
        } else {
            SprotoSender.HandlerSession(packet.session, data, offset);
        }
        SprotoCore.CloseDeserialize(sp)
        return null;
    }


    public static GetDeserialize(byteArray: Uint8Array, offset: number, size: number): SprotoTypeDeserialize {
        let ser = SprotoCore.mDeserialize.pop()
        if (ser == null) {
            ser = new SprotoTypeDeserialize
        }
        ser.Init(byteArray, offset, size)
        return ser
    }
}
