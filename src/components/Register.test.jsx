import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import Register from "./Register";

describe("Register Component", () => {
  it("renders correctly", () => {
    render(<Register />);
    // มี heading
    expect(screen.getByText(/สร้างบัญชีผู้ใช้/)).toBeInTheDocument();

    // มี input field
    expect(screen.getByLabelText(/ชื่อผู้ใช้/)).toBeInTheDocument();
    expect(screen.getByLabelText(/อีเมล/)).toBeInTheDocument();
    expect(screen.getByLabelText(/รหัสผ่าน/)).toBeInTheDocument();

    // มีปุ่มลงทะเบียน
    expect(
      screen.getByRole("button", { name: /ลงทะเบียน/ })
    ).toBeInTheDocument();
  });
});
