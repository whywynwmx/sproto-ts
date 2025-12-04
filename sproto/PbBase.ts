import { PbFuncDic } from "./PbFuncDic";

export abstract class PbBase {
	protected Protocol: PbFuncDic;

	public constructor() {
		this.Protocol = new PbFuncDic();
	}

	GetProtocol(): PbFuncDic {
		return this.Protocol;
	}
}
