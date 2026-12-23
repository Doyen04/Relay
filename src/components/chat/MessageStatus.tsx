"use client";

import type { MessageStatus as Status } from "@/models/types";
import Icon from "@/components/ui/Icon";

type Props = {
    status: Status;
    onInfo: () => void;
};

export default function MessageStatus({ status, onInfo }: Props) {
    return (
        <>
            <span aria-hidden="true" className={`ml-1 ${status.read ? "text-violet" : ""}`}>
                <Icon name={status.icon} size={15} />
            </span>
            <button
                type="button"
                onClick={onInfo}
                className="min-h-8 cursor-pointer rounded-md px-0.5 font-semibold underline-offset-2 hover:underline"
            >
                {status.label}
            </button>
        </>
    );
}
