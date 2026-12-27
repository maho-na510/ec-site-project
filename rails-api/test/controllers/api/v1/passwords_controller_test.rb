require "test_helper"

class Api::V1::PasswordsControllerTest < ActionDispatch::IntegrationTest
  setup do
    @user = users(:one)
  end

  test "forgot creates a reset token for existing user" do
    assert_difference("@user.password_reset_tokens.count", 1) do
      post "/api/v1/passwords/forgot", params: { email: @user.email }, as: :json
    end

    assert_response :ok
  end

  test "forgot returns the same response for unknown email" do
    post "/api/v1/passwords/forgot", params: { email: @user.email }, as: :json
    existing_body = response.body

    post "/api/v1/passwords/forgot", params: { email: "nobody@example.com" }, as: :json

    assert_response :ok
    assert_equal existing_body, response.body
  end

  test "reset changes the password and the token cannot be reused" do
    token = @user.password_reset_tokens.create!.token
    params = { token: token, password: "NewPass1", password_confirmation: "NewPass1" }

    post "/api/v1/passwords/reset", params: params, as: :json
    assert_response :ok
    assert @user.reload.authenticate("NewPass1")

    post "/api/v1/passwords/reset", params: params, as: :json
    assert_response :unauthorized
  end

  test "reset returns validation errors for a short password" do
    token = @user.password_reset_tokens.create!.token

    post "/api/v1/passwords/reset",
         params: { token: token, password: "abc1", password_confirmation: "abc1" }, as: :json

    assert_response :unprocessable_entity
    assert JSON.parse(response.body)["errors"]["password"].any?
  end
end
