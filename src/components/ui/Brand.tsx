import Icon from "./Icon";

export default function Brand() {
    return (
        <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-[11px] bg-violet text-cream">
                <Icon name="layers" size={23} />
            </span>
            <span className="text-[25px] font-bold tracking-[-.07em] text-ink">
                Relay<span className="text-violet">.</span>
            </span>
        </div>
    );
}
