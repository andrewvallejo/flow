/** The Flow mark enlarged behind the stage, without its circle */
export default function Desk() {
    return (
        <svg
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 h-full w-full"
            viewBox="0 0 513 514"
            preserveAspectRatio="xMidYMid slice"
        >
            <rect width="513" height="514" fill="var(--desk)" />
            <path
                d="M502.77 523L539.202 31.563C539.202 31.563 380.966 -38.021 202.067 164.208C23.1673 366.436 99.2947 512.128 99.2947 512.128L502.77 523Z"
                fill="var(--desk-band-a)"
            />
            <path
                d="M256.202 -18L-41.7978 347L-112.798 33L256.202 -18Z"
                fill="var(--desk-wedge)"
            />
            <path
                d="M567.999 615.635L601.499 163.635C601.499 163.635 455.999 99.6351 291.499 285.635C126.999 471.635 196.999 605.635 196.999 605.635L567.999 615.635Z"
                fill="var(--desk-band-b)"
            />
        </svg>
    );
}
