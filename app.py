import streamlit as st

st.title("AI Assignment: Resume Screening & Python Basics")

st.header("1) Number Pyramid")
n = st.slider("Rows", 1, 8, 4)
lines = []
for i in range(1, n + 1):
    spaces = " " * (n - i)
    asc = "".join(str(j) for j in range(1, i + 1))
    desc = "".join(str(j) for j in range(i - 1, 0, -1))
    lines.append(spaces + asc + desc)
st.code("\n".join(lines))

st.header("2) Prime Numbers Up to N")
limit = st.number_input("Enter a number", min_value=2, max_value=1000, value=20)
primes = [
    num for num in range(2, limit + 1)
    if all(num % d != 0 for d in range(2, int(num ** 0.5) + 1))
]
st.write(primes)
