# Request DTO Validation Rules

## AuthController.Register
- 
ame: @NotBlank
- email: @Email, @NotBlank (trimmed & lowercased)
- password: @Size(min = 8, max = 72) (BCrypt max input length is 72 bytes)

## AuthController.Login
- email: @NotBlank (trimmed & lowercased)
- password: @NotBlank

## AuthController.Role
- ole: @NotNull, @Pattern(regexp = "individual|hr|admin")

## DocumentController.Input
- 	itle: @NotBlank
- categoryId: @NotNull (must exist in categories)
- expiryDate: @NotNull (must not be before issueDate when issueDate is provided)
- eminderDays: @Min(1) (defaults to category defaultReminderDays if omitted)