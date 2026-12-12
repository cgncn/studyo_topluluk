
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "applications": {
                  Row: {
                    "applicant_name": string | null,"created_at": string,"created_by": string | null,"email": string | null,"id": string,"kvkk_consent_at": string | null,"payload": NonNullable<Json>,"status": Database["public"]['Enums']["application_status"],"tracking_code": string,"type": Database["public"]['Enums']["application_type"],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "applicant_name"?: string | null,"created_at"?: string,"created_by"?: string | null,"email"?: string | null,"id"?: string,"kvkk_consent_at"?: string | null,"payload"?: NonNullable<Json>,"status"?: Database["public"]['Enums']["application_status"],"tracking_code"?: string,"type": Database["public"]['Enums']["application_type"],"updated_at"?: string
                  }
                  Update: {
                    "applicant_name"?: string | null,"created_at"?: string,"created_by"?: string | null,"email"?: string | null,"id"?: string,"kvkk_consent_at"?: string | null,"payload"?: NonNullable<Json>,"status"?: Database["public"]['Enums']["application_status"],"tracking_code"?: string,"type"?: Database["public"]['Enums']["application_type"],"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"founder_applications": {
                  Row: {
                    "about": string | null,"created_at": string,"created_by": string,"cv_path": string | null,"id": string,"interested_projects": (string)[],"kvkk_consent_at": string,"sectors": (string)[],"skills": (string)[],"status": Database["public"]['Enums']["founding_status"],"terms_accepted_at": string,"time_commitment": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "about"?: string | null,"created_at"?: string,"created_by"?: string,"cv_path"?: string | null,"id"?: string,"interested_projects"?: (string)[],"kvkk_consent_at": string,"sectors"?: (string)[],"skills"?: (string)[],"status"?: Database["public"]['Enums']["founding_status"],"terms_accepted_at": string,"time_commitment": string,"updated_at"?: string
                  }
                  Update: {
                    "about"?: string | null,"created_at"?: string,"created_by"?: string,"cv_path"?: string | null,"id"?: string,"interested_projects"?: (string)[],"kvkk_consent_at"?: string,"sectors"?: (string)[],"skills"?: (string)[],"status"?: Database["public"]['Enums']["founding_status"],"terms_accepted_at"?: string,"time_commitment"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"founding_settings": {
                  Row: {
                    "forms_open": boolean,"id": boolean,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "forms_open"?: boolean,"id"?: boolean,"updated_at"?: string
                  }
                  Update: {
                    "forms_open"?: boolean,"id"?: boolean,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"idea_submissions": {
                  Row: {
                    "audience": string,"created_at": string,"created_by": string,"current_state": string,"id": string,"kvkk_consent_at": string,"owner_role": string,"problem": string,"sector": string | null,"status": Database["public"]['Enums']["founding_status"],"terms_accepted_at": string,"time_commitment": string,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "audience": string,"created_at"?: string,"created_by"?: string,"current_state": string,"id"?: string,"kvkk_consent_at": string,"owner_role": string,"problem": string,"sector"?: string | null,"status"?: Database["public"]['Enums']["founding_status"],"terms_accepted_at": string,"time_commitment": string,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "audience"?: string,"created_at"?: string,"created_by"?: string,"current_state"?: string,"id"?: string,"kvkk_consent_at"?: string,"owner_role"?: string,"problem"?: string,"sector"?: string | null,"status"?: Database["public"]['Enums']["founding_status"],"terms_accepted_at"?: string,"time_commitment"?: string,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"portfolio_items": {
                  Row: {
                    "created_at": string,"created_by": string,"description": string | null,"id": string,"image_path": string | null,"sort": number,"title": string,"updated_at": string,"url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string,"description"?: string | null,"id"?: string,"image_path"?: string | null,"sort"?: number,"title": string,"updated_at"?: string,"url"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string,"description"?: string | null,"id"?: string,"image_path"?: string | null,"sort"?: number,"title"?: string,"updated_at"?: string,"url"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"profiles": {
                  Row: {
                    "avatar_path": string | null,"bio": string | null,"city": string | null,"created_at": string,"created_by": string | null,"full_name": string | null,"github_url": string | null,"github_username": string | null,"headline": string | null,"id": string,"instagram_url": string | null,"interests": (string)[],"kvkk_consent_at": string | null,"linkedin_url": string | null,"onboarded_at": string | null,"profile_public": boolean,"provider_avatar_url": string | null,"role": Database["public"]['Enums']["user_role"],"show_github_repos": boolean,"startup_id": string | null,"suspended_at": string | null,"updated_at": string,"website_url": string | null,"x_url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "avatar_path"?: string | null,"bio"?: string | null,"city"?: string | null,"created_at"?: string,"created_by"?: string | null,"full_name"?: string | null,"github_url"?: string | null,"github_username"?: string | null,"headline"?: string | null,"id": string,"instagram_url"?: string | null,"interests"?: (string)[],"kvkk_consent_at"?: string | null,"linkedin_url"?: string | null,"onboarded_at"?: string | null,"profile_public"?: boolean,"provider_avatar_url"?: string | null,"role"?: Database["public"]['Enums']["user_role"],"show_github_repos"?: boolean,"startup_id"?: string | null,"suspended_at"?: string | null,"updated_at"?: string,"website_url"?: string | null,"x_url"?: string | null
                  }
                  Update: {
                    "avatar_path"?: string | null,"bio"?: string | null,"city"?: string | null,"created_at"?: string,"created_by"?: string | null,"full_name"?: string | null,"github_url"?: string | null,"github_username"?: string | null,"headline"?: string | null,"id"?: string,"instagram_url"?: string | null,"interests"?: (string)[],"kvkk_consent_at"?: string | null,"linkedin_url"?: string | null,"onboarded_at"?: string | null,"profile_public"?: boolean,"provider_avatar_url"?: string | null,"role"?: Database["public"]['Enums']["user_role"],"show_github_repos"?: boolean,"startup_id"?: string | null,"suspended_at"?: string | null,"updated_at"?: string,"website_url"?: string | null,"x_url"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "profiles_startup_id_fkey"
      columns: ["startup_id"]
isOneToOne: false
      referencedRelation: "startups"
      referencedColumns: ["id"]
    }
                  ]
                },"pub_events": {
                  Row: {
                    "capacity": number | null,"created_at": string,"created_by": string | null,"description": string | null,"ends_at": string | null,"id": string,"participant_count": number,"seats_taken": number | null,"starts_at": string | null,"title": string,"type": string,"updated_at": string,"venue": string | null,"yonetim_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "capacity"?: number | null,"created_at"?: string,"created_by"?: string | null,"description"?: string | null,"ends_at"?: string | null,"id"?: string,"participant_count"?: number,"seats_taken"?: number | null,"starts_at"?: string | null,"title": string,"type"?: string,"updated_at"?: string,"venue"?: string | null,"yonetim_id": string
                  }
                  Update: {
                    "capacity"?: number | null,"created_at"?: string,"created_by"?: string | null,"description"?: string | null,"ends_at"?: string | null,"id"?: string,"participant_count"?: number,"seats_taken"?: number | null,"starts_at"?: string | null,"title"?: string,"type"?: string,"updated_at"?: string,"venue"?: string | null,"yonetim_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"pub_investment_totals": {
                  Row: {
                    "created_at": string,"created_by": string | null,"cumulative_amount": number,"id": string,"investment_count": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"cumulative_amount"?: number,"id"?: string,"investment_count"?: number,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"cumulative_amount"?: number,"id"?: string,"investment_count"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"pub_investments": {
                  Row: {
                    "closed_year": number,"company_name": string,"created_at": string,"created_by": string | null,"id": string,"updated_at": string,"yonetim_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "closed_year": number,"company_name": string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"updated_at"?: string,"yonetim_id": string
                  }
                  Update: {
                    "closed_year"?: number,"company_name"?: string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"updated_at"?: string,"yonetim_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"pub_library_projects": {
                  Row: {
                    "created_at": string,"created_by": string | null,"id": string,"kind": string,"roles": (string)[],"sector": string | null,"sort": number,"source_url": string | null,"stage": string | null,"summary": string | null,"title": string,"updated_at": string,"yonetim_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"id"?: string,"kind": string,"roles"?: (string)[],"sector"?: string | null,"sort"?: number,"source_url"?: string | null,"stage"?: string | null,"summary"?: string | null,"title": string,"updated_at"?: string,"yonetim_id": string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"id"?: string,"kind"?: string,"roles"?: (string)[],"sector"?: string | null,"sort"?: number,"source_url"?: string | null,"stage"?: string | null,"summary"?: string | null,"title"?: string,"updated_at"?: string,"yonetim_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"pub_news": {
                  Row: {
                    "body_markdown": string | null,"cover_path": string | null,"created_at": string,"created_by": string | null,"id": string,"published_at": string | null,"slug": string,"title": string,"updated_at": string,"yonetim_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body_markdown"?: string | null,"cover_path"?: string | null,"created_at"?: string,"created_by"?: string | null,"id"?: string,"published_at"?: string | null,"slug": string,"title": string,"updated_at"?: string,"yonetim_id": string
                  }
                  Update: {
                    "body_markdown"?: string | null,"cover_path"?: string | null,"created_at"?: string,"created_by"?: string | null,"id"?: string,"published_at"?: string | null,"slug"?: string,"title"?: string,"updated_at"?: string,"yonetim_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"pub_projects": {
                  Row: {
                    "created_at": string,"created_by": string | null,"id": string,"name": string,"repo_url": string | null,"sector": string | null,"stage": string | null,"team_size": number | null,"updated_at": string,"yonetim_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"id"?: string,"name": string,"repo_url"?: string | null,"sector"?: string | null,"stage"?: string | null,"team_size"?: number | null,"updated_at"?: string,"yonetim_id": string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"id"?: string,"name"?: string,"repo_url"?: string | null,"sector"?: string | null,"stage"?: string | null,"team_size"?: number | null,"updated_at"?: string,"yonetim_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"pub_startups": {
                  Row: {
                    "activities": NonNullable<Json>,"address": string | null,"contact_email": string | null,"created_at": string,"created_by": string | null,"description": string | null,"id": string,"lat": number | null,"lng": number | null,"looking_for_roles": (string)[],"name": string,"sector": string | null,"slug": string | null,"social_urls": (string)[],"stage": string | null,"studio_member": boolean,"tagline": string | null,"team": NonNullable<Json>,"updated_at": string,"website": string | null,"yonetim_org_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "activities"?: NonNullable<Json>,"address"?: string | null,"contact_email"?: string | null,"created_at"?: string,"created_by"?: string | null,"description"?: string | null,"id"?: string,"lat"?: number | null,"lng"?: number | null,"looking_for_roles"?: (string)[],"name": string,"sector"?: string | null,"slug"?: string | null,"social_urls"?: (string)[],"stage"?: string | null,"studio_member"?: boolean,"tagline"?: string | null,"team"?: NonNullable<Json>,"updated_at"?: string,"website"?: string | null,"yonetim_org_id": string
                  }
                  Update: {
                    "activities"?: NonNullable<Json>,"address"?: string | null,"contact_email"?: string | null,"created_at"?: string,"created_by"?: string | null,"description"?: string | null,"id"?: string,"lat"?: number | null,"lng"?: number | null,"looking_for_roles"?: (string)[],"name"?: string,"sector"?: string | null,"slug"?: string | null,"social_urls"?: (string)[],"stage"?: string | null,"studio_member"?: boolean,"tagline"?: string | null,"team"?: NonNullable<Json>,"updated_at"?: string,"website"?: string | null,"yonetim_org_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"referrals": {
                  Row: {
                    "created_at": string,"created_by": string | null,"id": string,"link_url": string | null,"responded_at": string | null,"response": Database["public"]['Enums']["referral_response"] | null,"startup_id": string,"summary": string | null,"title": string,"updated_at": string,"yonetim_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"id"?: string,"link_url"?: string | null,"responded_at"?: string | null,"response"?: Database["public"]['Enums']["referral_response"] | null,"startup_id": string,"summary"?: string | null,"title": string,"updated_at"?: string,"yonetim_id": string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"id"?: string,"link_url"?: string | null,"responded_at"?: string | null,"response"?: Database["public"]['Enums']["referral_response"] | null,"startup_id"?: string,"summary"?: string | null,"title"?: string,"updated_at"?: string,"yonetim_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "referrals_startup_id_fkey"
      columns: ["startup_id"]
isOneToOne: false
      referencedRelation: "startups"
      referencedColumns: ["id"]
    }
                  ]
                },"startup_progress": {
                  Row: {
                    "created_at": string,"created_by": string | null,"current_stage": string | null,"id": string,"last_kpi_entry_at": string | null,"next_deadline_at": string | null,"overdue_step_count": number,"reported_at": string,"startup_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"current_stage"?: string | null,"id"?: string,"last_kpi_entry_at"?: string | null,"next_deadline_at"?: string | null,"overdue_step_count"?: number,"reported_at"?: string,"startup_id": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"current_stage"?: string | null,"id"?: string,"last_kpi_entry_at"?: string | null,"next_deadline_at"?: string | null,"overdue_step_count"?: number,"reported_at"?: string,"startup_id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "startup_progress_startup_id_fkey"
      columns: ["startup_id"]
isOneToOne: true
      referencedRelation: "startups"
      referencedColumns: ["id"]
    }
                  ]
                },"startups": {
                  Row: {
                    "contact_email": string | null,"created_at": string,"created_by": string | null,"id": string,"membership": Database["public"]['Enums']["membership_kind"],"name": string,"panel_enabled": boolean,"sector": string | null,"studio_member": boolean,"updated_at": string,"website": string | null,"yonetim_org_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "contact_email"?: string | null,"created_at"?: string,"created_by"?: string | null,"id"?: string,"membership"?: Database["public"]['Enums']["membership_kind"],"name": string,"panel_enabled"?: boolean,"sector"?: string | null,"studio_member"?: boolean,"updated_at"?: string,"website"?: string | null,"yonetim_org_id": string
                  }
                  Update: {
                    "contact_email"?: string | null,"created_at"?: string,"created_by"?: string | null,"id"?: string,"membership"?: Database["public"]['Enums']["membership_kind"],"name"?: string,"panel_enabled"?: boolean,"sector"?: string | null,"studio_member"?: boolean,"updated_at"?: string,"website"?: string | null,"yonetim_org_id"?: string
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            "public_application_counts": {
                  Row: {
                    "applications": number | null,"month": string | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"public_counters": {
                  Row: {
                    "metric": string | null,"updated_at": string | null,"value": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"public_events": {
                  Row: {
                    "capacity": number | null,"description": string | null,"ends_at": string | null,"id": string,"participant_count": number,"seats_taken": number | null,"starts_at": string | null,"title": string,"type": string,"updated_at": string,"venue": string | null
                  }
                  ComputedFields: never
                  Insert: {
                           "capacity"?: number | null,"description"?: string | null,"ends_at"?: string | null,"id"?: string | null,"participant_count"?: number | null,"seats_taken"?: number | null,"starts_at"?: string | null,"title"?: string | null,"type"?: string | null,"updated_at"?: string | null,"venue"?: string | null
                         }
                        Update: {
                           "capacity"?: number | null,"description"?: string | null,"ends_at"?: string | null,"id"?: string | null,"participant_count"?: number | null,"seats_taken"?: number | null,"starts_at"?: string | null,"title"?: string | null,"type"?: string | null,"updated_at"?: string | null,"venue"?: string | null
                         }
                        Relationships: [
                    
                  ]
                },"public_library_projects": {
                  Row: {
                    "id": string,"kind": string,"roles": (string)[],"sector": string | null,"sort": number,"source_url": string | null,"stage": string | null,"summary": string | null,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                           "id"?: string | null,"kind"?: string | null,"roles"?: (string)[] | null,"sector"?: string | null,"sort"?: number | null,"source_url"?: string | null,"stage"?: string | null,"summary"?: string | null,"title"?: string | null,"updated_at"?: string | null
                         }
                        Update: {
                           "id"?: string | null,"kind"?: string | null,"roles"?: (string)[] | null,"sector"?: string | null,"sort"?: number | null,"source_url"?: string | null,"stage"?: string | null,"summary"?: string | null,"title"?: string | null,"updated_at"?: string | null
                         }
                        Relationships: [
                    
                  ]
                },"public_news": {
                  Row: {
                    "body_markdown": string | null,"cover_path": string | null,"published_at": string | null,"slug": string,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                           "body_markdown"?: string | null,"cover_path"?: string | null,"published_at"?: string | null,"slug"?: string | null,"title"?: string | null,"updated_at"?: string | null
                         }
                        Update: {
                           "body_markdown"?: string | null,"cover_path"?: string | null,"published_at"?: string | null,"slug"?: string | null,"title"?: string | null,"updated_at"?: string | null
                         }
                        Relationships: [
                    
                  ]
                },"public_profiles": {
                  Row: {
                    "avatar_path": string | null,"bio": string | null,"city": string | null,"full_name": string | null,"github_url": string | null,"github_username": string | null,"headline": string | null,"id": string,"instagram_url": string | null,"interests": (string)[],"linkedin_url": string | null,"provider_avatar_url": string | null,"updated_at": string,"website_url": string | null,"x_url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                           "avatar_path"?: string | null,"bio"?: string | null,"city"?: string | null,"full_name"?: string | null,"github_url"?: string | null,"github_username"?: never,"headline"?: string | null,"id"?: string | null,"instagram_url"?: string | null,"interests"?: (string)[] | null,"linkedin_url"?: string | null,"provider_avatar_url"?: string | null,"updated_at"?: string | null,"website_url"?: string | null,"x_url"?: string | null
                         }
                        Update: {
                           "avatar_path"?: string | null,"bio"?: string | null,"city"?: string | null,"full_name"?: string | null,"github_url"?: string | null,"github_username"?: never,"headline"?: string | null,"id"?: string | null,"instagram_url"?: string | null,"interests"?: (string)[] | null,"linkedin_url"?: string | null,"provider_avatar_url"?: string | null,"updated_at"?: string | null,"website_url"?: string | null,"x_url"?: string | null
                         }
                        Relationships: [
                    
                  ]
                },"public_projects": {
                  Row: {
                    "id": string,"name": string,"repo_url": string | null,"sector": string | null,"stage": string | null,"team_size": number | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                           "id"?: string | null,"name"?: string | null,"repo_url"?: string | null,"sector"?: string | null,"stage"?: string | null,"team_size"?: number | null,"updated_at"?: string | null
                         }
                        Update: {
                           "id"?: string | null,"name"?: string | null,"repo_url"?: string | null,"sector"?: string | null,"stage"?: string | null,"team_size"?: number | null,"updated_at"?: string | null
                         }
                        Relationships: [
                    
                  ]
                },"public_startups": {
                  Row: {
                    "activities": NonNullable<Json>,"address": string | null,"contact_email": string | null,"description": string | null,"id": string,"lat": number | null,"lng": number | null,"looking_for_roles": (string)[],"name": string,"sector": string | null,"slug": string | null,"social_urls": (string)[],"stage": string | null,"studio_member": boolean,"tagline": string | null,"team": NonNullable<Json>,"updated_at": string,"website": string | null
                  }
                  ComputedFields: never
                  Insert: {
                           "activities"?: Json | null,"address"?: string | null,"contact_email"?: string | null,"description"?: string | null,"id"?: string | null,"lat"?: number | null,"lng"?: number | null,"looking_for_roles"?: (string)[] | null,"name"?: string | null,"sector"?: string | null,"slug"?: string | null,"social_urls"?: (string)[] | null,"stage"?: string | null,"studio_member"?: boolean | null,"tagline"?: string | null,"team"?: Json | null,"updated_at"?: string | null,"website"?: string | null
                         }
                        Update: {
                           "activities"?: Json | null,"address"?: string | null,"contact_email"?: string | null,"description"?: string | null,"id"?: string | null,"lat"?: number | null,"lng"?: number | null,"looking_for_roles"?: (string)[] | null,"name"?: string | null,"sector"?: string | null,"slug"?: string | null,"social_urls"?: (string)[] | null,"stage"?: string | null,"studio_member"?: boolean | null,"tagline"?: string | null,"team"?: Json | null,"updated_at"?: string | null,"website"?: string | null
                         }
                        Relationships: [
                    
                  ]
                }
          }
          Functions: {
            "application_status_by_code":
{ Args: { "p_code": string }; Returns: string
                           },
"complete_onboarding":
{ Args: { "p_full_name": string,"p_headline": string,"p_interests": (string)[],"p_kvkk": boolean }; Returns: undefined
                           },
"founding_pull":
{ Args: { "p_since": string }; Returns: Json
                           },
"submit_application":
{ Args: { "p_applicant_name": string,"p_consent": boolean,"p_email": string,"p_honeypot"?: string,"p_payload": Json,"p_type": Database["public"]['Enums']["application_type"] }; Returns: string
                           }
          }
          Enums: {
            "application_status": "new"|"in_review"|"accepted"|"rejected","application_type": "startup"|"map_listing"|"independent_startup","founding_status": "new"|"in_review"|"projectized"|"team_forming"|"closed","membership_kind": "studio"|"independent"|"none","referral_response": "interested"|"declined","user_role": "admin"|"startup"|"member"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "application_status": ["new", "in_review", "accepted", "rejected"],"application_type": ["startup", "map_listing", "independent_startup"],"founding_status": ["new", "in_review", "projectized", "team_forming", "closed"],"membership_kind": ["studio", "independent", "none"],"referral_response": ["interested", "declined"],"user_role": ["admin", "startup", "member"]
          }
        }
} as const
