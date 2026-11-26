type CounterProps = {
  value: number;
  suffix?: string;
};

export default function Counter({ value, suffix }: CounterProps) {
  return <span>{value.toLocaleString("en-US")}{suffix}</span>;
}
