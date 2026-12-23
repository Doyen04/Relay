"use client";

import Icon from "@/components/ui/Icon";
import Modal from "@/components/ui/Modal";
import { primary, secondary } from "@/styles/ui-classes";

export default function NotificationPromptDialog({
    appleMobile,
    onAllow,
    onClose,
}: {
    appleMobile: boolean;
    onAllow: () => void;
    onClose: () => void;
}) {
    return (
        <Modal title="Turn on notifications?" close={onClose}>
            <span className="mb-4 grid size-14 place-items-center rounded-full bg-lilac text-violet">
                <Icon name="bell" size={26} />
            </span>
            <p className="leading-7">
                Get alerted when a message arrives, even while Relay is in the background.
            </p>
            {appleMobile && (
                <p className="mt-3 rounded-2xl bg-cream p-4 text-sm font-semibold">
                    Add Relay to your Home Screen first.
                </p>
            )}
            <div className="mt-5 flex flex-wrap justify-end gap-2">
                <button className={secondary} onClick={onClose}>
                    Not now
                </button>
                <button className={primary} onClick={onAllow}>
                    Allow notifications
                </button>
            </div>
        </Modal>
    );
}
