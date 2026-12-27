module Api
  module V1
    class PasswordsController < ApplicationController
      skip_before_action :authenticate_user!, only: [:forgot, :reset]

      # POST /api/v1/passwords/forgot
      def forgot
        email = params[:email]&.downcase

        unless email.present?
          render json: {
            error: 'Email is required'
          }, status: :bad_request
          return
        end

        result = PasswordResetService.new(email: email).request_reset

        render json: { message: result[:message] }, status: :ok
      end

      # POST /api/v1/passwords/reset
      def reset
        token = params[:token]
        new_password = params[:password]
        password_confirmation = params[:password_confirmation]

        unless token.present? && new_password.present?
          render json: {
            error: 'Token and password are required'
          }, status: :bad_request
          return
        end

        unless new_password == password_confirmation
          render json: {
            error: 'Passwords do not match'
          }, status: :unprocessable_entity
          return
        end

        result = PasswordResetService.new(
          token: token,
          password: new_password,
          password_confirmation: password_confirmation
        ).reset_password

        if result[:success]
          render json: { message: result[:message] }, status: :ok
        elsif result[:errors]
          render json: {
            error: 'Password reset failed',
            errors: result[:errors]
          }, status: :unprocessable_entity
        else
          render json: {
            error: 'Invalid or expired token',
            message: 'Please request a new password reset'
          }, status: :unauthorized
        end
      end

      private

      def public_action?
        true
      end
    end
  end
end
